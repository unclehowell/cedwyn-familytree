# Family Tree flywheel

Owner architecture, 27 Dec 2026: every webapp keeps itself updated;
catalogue records are the central database; this webapp holds its own
slice of only the records it cites; the union of all webapp slices must
rebuild the centre if it is lost; a github.io mirror serves visitors
when bucklerfamily.estate is down.

## The cycle
1. **Centre to slice (every 6 hours, automatic).**
   `.github/workflows/sync-central.yml` runs `tools/sync_central.py`,
   which collects every catalogue ID cited in `public/people.json`, all
   `public/people-*.json` overlays and `public/index.html`, pulls the
   full record payloads from the catalogue mirror
   (https://unclehowell.github.io/cedwyn-catalogue/mirror/mirror.json,
   apex API as fallback), and rewrites `public/data/slice.json`
   (full payload + sha256 + citing people per record, honest
   `not_in_central` list) and the derived pointer view
   `public/data/central.json`. One-way, derived, never hand-edited:
   the symlink-type sync. A run that can read fewer than half the
   previously held records leaves the slice untouched.
2. **Tree data changes** land as a new dated overlay
   (`public/people-YYYY-MM-DD.<letter>.json`) listed in `OVERLAYS` in
   `public/index.html`, never by editing people.json in place. Living
   people: initial + birth year only, in names, summaries and source
   labels. Placeholders stay clearly labelled, never merged with real
   people on a spelling.
3. **Check before release:** `python3 tools/check_tree.py` must pass
   (overlays present, patches land, links resolve, no column collision,
   living initials only, slice covers every cited ID or lists it
   missing, slice hashes match payloads).
4. **Publish both addresses in the same batch:** the apex route
   https://bucklerfamily.estate/familytree/ and the fallback mirror
   https://unclehowell.github.io/cedwyn-familytree/ (branch Pages
   serving this repo; root `index.html` redirects to `public/`).
   Verify both rendered — tree draws, current version, no overlay
   404s — before calling either live. On the mirror the page shows a
   fallback note and catalogue links point at the catalogue mirror,
   never back into Cloudflare.
5. **Visitor cache:** the page caches the merged tree and the slice on
   the device (localStorage) and falls back to the last good copy if a
   fetch fails, so a centre or network outage does not blank the tree.

## Rebuilding the centre from slices
Each slice record is the centre's full payload with its sha256, so
collecting `records` from every webapp's `public/data/slice.json`,
dedupe by ID, verifying hashes, rebuilds every record any webapp
cites. Records no webapp cites are the centre's own responsibility;
`not_in_central` lists (here: CE- case-email references not yet in the
centre) are the queue for cataloguing them.

## The dragnet (owner direction, 28 Dec 2026 01:14 GMT)
This flywheel's job is the dragnet that builds the tree out: sweep every
name, marriage, baptism, burial, census, probate, press and catalogue
record touching Williams, Mathew/Matthews, Jenkins, Morgan, Reynolds and
Buckler, and every candidate link, one matrix cell per run. Ledger,
grades (proved / candidate / testimony / placeholder / ruled out),
seed state and queued cells: DRAGNET.md. Never merge same-name people;
living initial + birth year only; unknowns auto-append to the existing
holder draft (gate, nothing sent); blocked cell = queue exact, next cell.
A daily scheduled run (familytree-dragnet-flywheel) works the ledger and
reports only material change or a measurable milestone in the Family
Tree chat; GitHub/HubSpot writes queue exact for the one attended
approval bundle, never a separate prompt.
