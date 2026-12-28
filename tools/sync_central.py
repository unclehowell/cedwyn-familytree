#!/usr/bin/env python3
"""Build this webapp's slice of the central catalogue.

Owner architecture, 27 Dec 2026: catalogue records are the central
database; each webapp keeps its own backend slice holding only the
records that pertain to it, synced one-way from the centre (symlink-type:
derived, never hand-edited, no hand duplication), cached on the visitor's
device, and designed so the union of all webapp slices can rebuild the
centre if it is lost.

So public/data/slice.json holds the FULL record payload for every
catalogue ID this tree cites (people.json, every overlay, index.html),
with a sha256 per record, who cites it, and an honest not_in_central
list. public/data/central.json is a small pointer view generated from
the same run for older readers. Source is the catalogue's github.io
mirror first (it survives a Cloudflare outage), the apex API as
fallback. Run by .github/workflows/sync-central.yml every 6 hours.
"""
import datetime
import glob
import hashlib
import json
import pathlib
import re
import sys
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
MIRROR = "https://unclehowell.github.io/cedwyn-catalogue/mirror/mirror.json"
API = "https://bucklerfamily.estate/api/catalogue"
ID_RE = re.compile(r"\b(?:EV|MR|AR|MED)-\d{4}\b|\bCE-\d{4}-\d{4}\b")
OUT_SLICE = ROOT / "public" / "data" / "slice.json"
OUT_POINTER = ROOT / "public" / "data" / "central.json"
POINTER_FIELDS = ("id", "kind", "title", "date_display", "date_sort", "status", "page")


def cited_ids():
    ids, cited_by = set(), {}
    files = sorted(glob.glob(str(ROOT / "public" / "*.json"))) + [str(ROOT / "public" / "index.html")]
    for name in files:
        text = pathlib.Path(name).read_text(encoding="utf-8")
        ids |= set(ID_RE.findall(text))
        try:
            doc = json.loads(text)
        except Exception:
            continue
        people = list(doc.get("people") or []) + list(doc.get("people_add") or [])
        for person in people:
            for source in person.get("sources") or []:
                ref = source.get("ref")
                if ref and ID_RE.fullmatch(ref):
                    cited_by.setdefault(ref, set()).add(person.get("id"))
    return ids, {k: sorted(v) for k, v in cited_by.items()}


def fetch_centre():
    try:
        req = urllib.request.Request(MIRROR, headers={"User-Agent": "cedwyn-webapp-sync/2.0"})
        doc = json.load(urllib.request.urlopen(req, timeout=60))
        records = {r["id"]: r for r in doc.get("records", []) if r.get("id")}
        if records:
            return records, MIRROR, doc.get("built")
    except Exception as e:
        print(f"mirror unreadable ({e}); trying apex API")
    records, off, total = {}, 0, None
    while True:
        req = urllib.request.Request(f"{API}?limit=500&offset={off}",
                                     headers={"User-Agent": "cedwyn-webapp-sync/2.0"})
        page = json.load(urllib.request.urlopen(req, timeout=60))
        rows = page.get("items") or []
        total = page.get("total", total)
        for row in rows:
            if row.get("id"):
                records[row["id"]] = row
        off += len(rows)
        if not rows or (total is not None and off >= total):
            break
    if total is None or len(records) < total:
        sys.exit(f"catalogue listing incomplete ({len(records)} of {total}); slice left as it was")
    return records, API, None


def main():
    ids, cited_by = cited_ids()
    centre, source, built = fetch_centre()
    records, missing = {}, []
    for rid in sorted(ids):
        if rid in centre:
            payload = centre[rid]
            records[rid] = {
                "sha256": hashlib.sha256(
                    json.dumps(payload, sort_keys=True, ensure_ascii=False).encode()).hexdigest(),
                "cited_by": cited_by.get(rid, []),
                "record": payload,
            }
        else:
            missing.append(rid)
    prev = {}
    try:
        prev = json.loads(OUT_SLICE.read_text(encoding="utf-8"))
    except Exception:
        pass
    if len(records) < max(1, len(prev.get("records", {})) // 2):
        sys.exit(f"only {len(records)} of {len(ids)} cited records readable; slice left as it was")
    now = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    slice_doc = {
        "app": "familytree",
        "route": "https://bucklerfamily.estate/familytree/",
        "mirror": "https://unclehowell.github.io/cedwyn-familytree/",
        "note": "This webapp's slice of the central catalogue: full payloads for only the "
                "records this tree cites, one-way synced, never hand-edited. Union of all "
                "webapp slices rebuilds the centre. Regenerate: python3 tools/sync_central.py",
        "source": source,
        "source_built": built,
        "synced_utc": now,
        "cited": len(ids),
        "count": len(records),
        "not_in_central": missing,
        "records": records,
    }
    pointer = {
        "source": source,
        "note": "Pointer view generated from public/data/slice.json in the same sync run; "
                "the slice is the record, this file is derived. Never edit by hand.",
        "fields": list(POINTER_FIELDS),
        "synced_utc": now,
        "count": len(records),
        "not_in_central": missing,
        "items": {rid: {k: (records[rid]["record"].get(k) if k != "date_display"
                            else records[rid]["record"].get("date_display")
                            or records[rid]["record"].get("date"))
                        for k in POINTER_FIELDS} for rid in records},
    }
    OUT_SLICE.parent.mkdir(parents=True, exist_ok=True)
    OUT_SLICE.write_text(json.dumps(slice_doc, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    OUT_POINTER.write_text(json.dumps(pointer, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"slice written: {len(records)} of {len(ids)} cited records, "
          f"{len(missing)} not in centre, source {source}")


if __name__ == "__main__":
    main()
