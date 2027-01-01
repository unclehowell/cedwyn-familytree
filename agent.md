# agent.md — working rules for cedwyn-familytree

Notes for any agent (Freebuff, Muse, Pally, Instinct) that edits this repo.

## Source and scope

- Source repo: `unclehowell/cedwyn-familytree` (`main`). Live route: https://bucklerfamily.estate/familytree/.
- Base data: `public/people.json` (v0.8.0). Changes land as dated overlays, never by hand edits to the base.
- Each overlay is added to `OVERLAYS` in `public/index.html` and to the `versions_add` list with its dated change note.
- `public/data/slice.json` and `public/data/central.json` are one-way synced from the central catalogue. Do not hand-edit.
- Living people: initials and birth year only. Named only at the family's explicit request (LV-0001).

## Years at the house (owner rule, 1 Jan 2027)

- Store `manor_years` (number) and `manor_basis` (text: starts "Known" or "Estimated") on the person, in a dated overlay.
- Bands: 25 or less = thin, 26–74 = medium (about 50), 75+ = thick. Do not use a 63+ cut.
- The page reads explicit data only. Do not scrape years from summaries.
- Shared lines use the higher tier of the people they join.

## Records from outside the tree

- Diary or other testimony records that are not linked to the family go in a dated overlay with `diagram:false`, `diary:true` and a `status` label (`testimony` or `context candidate`).
- Never merge a person on a shared name. Every link is proved, candidate, testimony or placeholder.

## Release flow (rigid)

1. One open PR only. Park the other PRs while a carrier PR is pending.
2. Rebase the carrier on current `main`, bump the version in a new overlay and `versions_add`.
3. Same PR must include `CHANGELOG.md`, `README.md` and `agent.md` updates, and the rollback steps in the PR body.
4. Run `python3 tools/check_tree.py` and check the rendered page in a preview.
5. Show the Cloudflare preview to the owner before any deploy. No deploy without owner approval.
6. Merge, then re-release and bump +0.0.1. Auto-merge only after 4h idle; any activity resets the timer.

## Rollback

- Revert the merge commit on `main` (`git revert <merge-sha>`), or remove the overlay file and its entry in `OVERLAYS` in `public/index.html`, then re-run `python3 tools/check_tree.py`.
- The previous version's tree data stays intact because it lives in earlier dated overlays.

## Checks

- `python3 tools/check_tree.py` (overlays present, patches land, links resolve, no column collisions, living initials only, slice hashes match).
- The page loads with no console errors in the preview before release.
