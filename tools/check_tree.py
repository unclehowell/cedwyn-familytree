#!/usr/bin/env python3
"""Check the family tree data the way the page loads it.

Fails (exit 1) when: an overlay named in public/index.html is missing,
a patch targets a person who does not exist yet, ids duplicate, a
parent/spouse link dangles, two shown people share a generation/column,
a living person is shown with a full first name (owner LV-0001 is named
at his own request, 18 Dec 2026; gap labels are not people), or the
final version is not the highest version any overlay declares.
"""
import copy
import glob
import hashlib
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
NAMED_AT_OWN_REQUEST = {"LV-0001"}
LABELS_NOT_NAMES = {"Child", "Sister", "Children", "Grandchildren", "Five sisters"}


def vkey(v):
    return tuple(int(x or 0) for x in str(v or "0").split("."))


def main():
    html = (PUBLIC / "index.html").read_text()
    m = re.search(r"var OVERLAYS=\[(.*?)\];", html)
    if not m:
        print("FAIL: OVERLAYS list not found in public/index.html")
        return 1
    overlays = re.findall(r'"([^"]+)"', m.group(1))
    errors = []
    for name in overlays:
        if not (PUBLIC / name).exists():
            errors.append(f"overlay listed but missing: {name}")
    # v0.14.0: the page code lives in public/tree.js, public/app.js and public/chrome.js.
    script = html
    for extra in ("tree.js", "app.js", "chrome.js"):
        extra_path = PUBLIC / extra
        if not extra_path.exists():
            errors.append(f"script listed but missing: {extra}")
            continue
        script += extra_path.read_text()
    if "labelScale" not in script or "0.3/view.k" not in script:
        errors.append("label counter-scale missing (9px floor at full zoom-out)")
    if "page versions" not in script.lower() or "new records by email" not in script.lower():
        errors.append("chrome removal (e-books/email/page versions) missing")
    if "rowOffset" not in script.split("function pos")[1].split("}")[0]:
        errors.append("renderer pos() does not honour rowOffset (remarriage row)")

    data = json.loads((PUBLIC / "people.json").read_text())
    highest = data.get("version")
    for name in overlays:
        path = PUBLIC / name
        if not path.exists():
            continue
        o = json.loads(path.read_text())
        for v in [o.get("version")] + [x.get("v") for x in o.get("versions_add", [])]:
            if v and vkey(v) > vkey(highest):
                highest = v
        if o.get("version") and vkey(o["version"]) > vkey(data.get("version")):
            data["version"] = o["version"]
        for v in o.get("versions_add", []):
            if v.get("v") and vkey(v["v"]) > vkey(data.get("version")):
                data["version"] = v["v"]
            ex = [x for x in data.get("versions", []) if x["v"] == v["v"]]
            if ex:
                ex[0].update(copy.deepcopy(v))
            else:
                data.setdefault("versions", []).append(copy.deepcopy(v))
        by = {p["id"]: p for p in data["people"]}
        for p in o.get("people_add", []):
            if p["id"] in by:
                by[p["id"]].update(copy.deepcopy(p))
            else:
                data["people"].append(copy.deepcopy(p))
                by[p["id"]] = data["people"][-1]
        for pid, patch in (o.get("people_patch") or {}).items():
            person = by.get(pid)
            if person is None:
                errors.append(f"{name}: patch targets missing person {pid}")
                continue
            for k, v in patch.items():
                if k.endswith("_add"):
                    key = k[:-4]
                    person.setdefault(key, [])
                    for item in v:
                        if item not in person[key]:
                            person[key].append(copy.deepcopy(item))
                else:
                    person[k] = copy.deepcopy(v)

    ids = [p["id"] for p in data["people"]]
    for pid in sorted({x for x in ids if ids.count(x) > 1}):
        errors.append(f"duplicate id: {pid}")
    idset = set(ids)
    cells = {}
    for p in data["people"]:
        links = list(p.get("parents") or []) + list(p.get("spouses") or [])
        if p.get("spouse"):
            links.append(p["spouse"])
        for link in links:
            if link.get("id") not in idset:
                errors.append(f"{p['id']}: dangling link to {link.get('id')}")
        if p.get("diagram") is not False and p.get("col") is not None:
            cell = (p.get("gen"), p.get("col"))
            if cell in cells:
                errors.append(f"column collision {cell}: {cells[cell]} and {p['id']}")
            cells[cell] = p["id"]
        if p.get("living") and not p.get("gap") and p["id"] not in NAMED_AT_OWN_REQUEST and p.get("name") not in LABELS_NOT_NAMES:
            first = (p.get("name") or "").split(" ")[0]
            if len(first) > 2:
                errors.append(f"{p['id']}: living person shown with full first name {p.get('name')!r}")
        # v0.14.0: years at the house are explicit data only (owner rule, 1 Jan 2027).
        if "manor_years" in p:
            my = p["manor_years"]
            if isinstance(my, bool) or not isinstance(my, (int, float)) or my != my or my <= 0:
                errors.append(f"{p['id']}: manor_years must be a positive number, got {my!r}")
            if p.get("ph") or p.get("gap"):
                errors.append(f"{p['id']}: manor_years set on a placeholder/gap")
            mb = p.get("manor_basis")
            if not isinstance(mb, str) or not mb.strip():
                errors.append(f"{p['id']}: manor_years without manor_basis")
            elif not re.match(r"^(Known|Estimated)\b", mb):
                errors.append(f"{p['id']}: manor_basis must start with Known or Estimated")
        elif p.get("manor_basis"):
            errors.append(f"{p['id']}: manor_basis without manor_years")
    if data.get("version") != highest:
        errors.append(f"final version {data.get('version')} != highest declared {highest}")

    # Federated slice: every cited catalogue ID is held in full or listed missing; hashes match.
    cited = set()
    for name in sorted(glob.glob(str(PUBLIC / "*.json"))) + [str(PUBLIC / "index.html")]:
        cited |= set(re.findall(r"\b(?:EV|MR|AR|MED)-\d{4}\b|\bCE-\d{4}-\d{4}\b",
                                pathlib.Path(name).read_text()))
    slice_path = PUBLIC / "data" / "slice.json"
    if not slice_path.exists():
        errors.append("public/data/slice.json missing (run tools/sync_central.py)")
        slice_doc = {"records": {}, "not_in_central": []}
    else:
        slice_doc = json.loads(slice_path.read_text())
    held = set(slice_doc.get("records", {}))
    listed_missing = set(slice_doc.get("not_in_central", []))
    for rid in sorted(cited - held - listed_missing):
        errors.append(f"cited record neither in slice nor listed missing: {rid}")
    for rid, entry in slice_doc.get("records", {}).items():
        digest = hashlib.sha256(json.dumps(entry.get("record"), sort_keys=True,
                                           ensure_ascii=False).encode()).hexdigest()
        if digest != entry.get("sha256"):
            errors.append(f"slice hash mismatch: {rid}")
    if not (ROOT / "index.html").exists():
        errors.append("root index.html redirect missing (github.io mirror entry)")

    manor_n = sum(1 for p in data["people"] if "manor_years" in p)
    print(f"people={len(data['people'])} version={data.get('version')} overlays={len(overlays)} "
          f"manor_years={manor_n} slice={len(held)}/{len(cited)} cited records held, "
          f"{len(listed_missing)} not in centre")
    if errors:
        for e in errors:
            print("FAIL:", e)
        return 1
    print("OK: overlays present, patches land, links resolve, no collisions, living initials only")
    return 0


if __name__ == "__main__":
    sys.exit(main())
