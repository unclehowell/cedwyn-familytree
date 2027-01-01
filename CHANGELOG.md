# Changelog — cedwyn-familytree

All changes to the Family Tree webapp at https://bucklerfamily.estate/familytree/.
One version per dated overlay in `public/`. New entries go on top.

## 0.14.0 — 1 January 2027

Overlay: `public/people-2027-01-01.h.json` (carried in PR #21; rebased on `main` v0.13.0).

### Changed (restyle of the tree page)
- Warm parchment look with a title bar and version label.
- Each person sits in a card with a serif name, dates and a "years at the house" line.
- Legend now shows the three line thicknesses and the placeholder box.
- Dark mode kept.

### Added (three line thicknesses for years at the house)
- Rule (owner, 1 Jan 2027): 25 years or less = thin, 26–74 years = medium (about 50), 75 years or more = thick.
- Line and border thickness now come from one number per person: `manor_years`, with a `manor_basis` note that says if it is known or estimated.
- Tiers apply to spouse lines, parent–child lines, the person card border and the silhouette outline.
- Explicit values added for 9 people (per overlay): PE-0001 (12+), PE-0002 (36 est.), PE-0003 (53 est.), PE-0004 (63 est.), PE-0005 (46 est.), PE-0006 (82), PE-0008 (70), PE-0009 (31 est.), PE-0010 (51).
- Removed the old text scrape that took years from sentences in `place` and `summary`. Only explicit data now counts.

### Added (data from The Diary of William Thomas, May 1770)
- 8 entries from page 236 added as unlinked records (ids DY-0001 to DY-0008). They are not drawn on the chart.
- 6 are graded testimony; 2 Llandough entries (Edmund Vaughan, Evan Rimbrion) are local context candidates.
- A "Diary · May 1770" button opens the list. Each entry links to its own detail sheet.
- Source: *The Diary of William Thomas 1762–1795*, abridged and edited by R. T. W. Denning, from a transcript by J. B. Davies and G. H. Rhys, p.236.

### Docs in this release
- Added `CHANGELOG.md` and `agent.md`.
- Updated `README.md`.
- Kept `docs/2026-12-21-family-tree-ambiguity-register.md` from the earlier PR #21 work.
- Version history entry `0.14.0` added to the tree data.

## Earlier releases
- 0.13.0 — overlay loader applies every overlay in order; shown version is the highest declared (see `public/people-2026-12-27.g.json`).
- 0.11.0 — ambiguity register checked against catalogue records (Pally, 22 Dec 2026).
- 0.10.0 — overlay loader and expansion to 75 people.
- 0.8.0 — base `public/people.json`.
