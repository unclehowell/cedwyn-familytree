# cedwyn-familytree

Family Tree webapp for https://bucklerfamily.estate/familytree/ (split from unclehowell/cedwyn familytree).

- **Live:** https://bucklerfamily.estate/familytree/
- **Mirror:** https://unclehowell.github.io/cedwyn-familytree/
- **Current version:** v0.14.0 (see `CHANGELOG.md`)
- **Data:** `public/people.json` (base) plus dated overlays in `public/people-*.json`, listed in `OVERLAYS` in `public/index.html`. The highest declared version is shown.
- **Catalogue copy:** `public/data/slice.json` and `public/data/central.json` are synced from the central catalogue. Do not hand-edit them.
- **Diary records:** `public/people-2027-01-01.h.json` holds the May 1770 entries from *The Diary of William Thomas* and the `manor_years` values.

## Check before release

```sh
python3 tools/check_tree.py
```

The page must load `public/index.html` with all overlays. Check the rendered tree in a preview before deploy.

## Conventions

- Years at the house use `manor_years` plus `manor_basis` in a dated overlay. Tiers: 25 or less thin, 26–74 medium, 75+ thick.
- Living people show initials and birth year only (owner LV-0001 is named at his own request).
- Placeholders stay marked as placeholders. Candidate and testimony records are labelled as such.
- See `agent.md` for the release and PR rules, and `DRAGNET.md` for the research sweep.
