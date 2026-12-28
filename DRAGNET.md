# Family Tree dragnet — sweep ledger

Owner direction, 28 Dec 2026 01:14 GMT: "Setup a flywheel to build out
the family tree webapp and that is the dragnet."

The dragnet sweeps every name, marriage, baptism, burial, census,
probate, press and catalogue record touching the tree's surnames —
**Williams, Mathew/Matthews, Jenkins, Morgan, Reynolds, Buckler**
(plus married-in names as they arise: Sloper, Snapper, Harris, Godfrey,
Smith) — and every candidate link between them. Nothing is merged on a
shared name. Every person and link is graded:

- **proved** — a record read in full names the person/link;
- **candidate** — a record could be this person/link, identity chain
  not tied (kept separate, dashed, basis stated);
- **testimony** — family account only, no record yet;
- **placeholder** — someone must exist, name unknown, clearly labelled;
- **ruled out / not found** — searched, with where and when, so the
  cell is not re-swept blindly.

Living people: initial + birth year only, everywhere. Unknowns append
to the existing amalgamated HubSpot draft to the holder who can answer
(one draft per recipient, gate applies, nothing sent ungated). Tree
changes land as dated overlays; `python3 tools/check_tree.py` must pass;
publish apex + mirror together and verify both rendered.

## Sweep matrix (one cell per flywheel run)
Rows: surnames above, with spelling variants (Mathew/Mathews/Matthews,
Gedrych/Gedrick kept separate until tied, Ty Mawr/Tŷ Mawr/Cedfin).
Columns: parish registers (baptism/marriage/burial: Llandough, Leckwith,
Cogan, Penarth, Bonvilston, St Mary Cardiff, Eglwysilan), census
1841–1921, probate calendars/wills, press (Welsh Newspapers Online),
catalogue + Kissed Frogs quarantine, GRO indexes (FreeBMD), tithe and
rate books, directories. Each run: pick the oldest unswept cell, search
held corpus first (catalogue mirror, slice, Q&A, ebooks, spill), then
free web sources; record denominator (what was searched), hits graded,
settling record named for every candidate; prepare overlay/queue exact;
never idle on a blocked cell — queue it and take the next.

## Seed state, 28 Dec 2026
- Tree: 83 people (v0.13.0 prepared, not yet live), slice 19/42 cited
  catalogue records held in full, 23 CE- references not yet in centre.
- Chain grades today: Rachel Mathew m. Edward Jenkins — testimony;
  Amelia Jenkins m. John Williams — candidate (John Williams of
  Bonvilston m. Amelia Jenkins, Leckwith, 27 Apr 1824, index transcript
  only, original unread); John II (b. Leckwith c.1828) m. Mary Morgan —
  census/directories held, marriage record still to tie; John III m.
  Esther Reynolds — marriage certificate/1911–1921 census occupation
  columns are the settling records; Mary m. Frederick Buckler — held.
- **Pwllypant test closed for now:** Great House Williams ↔ William
  Evans Williams of Pwllypant, Caerphilly — no link found, unproved,
  low confidence; two different families on present evidence. Report:
  workspace/goals/buckler-family-estate-research/files/llandough-caerphilly-williams-link-test-2026-12-28.md
  Settling records if reopened: Leckwith marriage register original
  1824 + John II baptism c.1828; Eglwysilan baptism/will of William
  Williams of Eglwysilan; NLW D258/97 family notes, D242/17 will,
  D247/61 David Williams of Newport will 1847. Unknowns to existing
  NLW/Glamorgan drafts only.
- **Seamstress/queen check closed:** not found for any family woman
  (Esther Reynolds, Mary Morgan, Amelia Jenkins, Rachel Mathew, Mary
  Doreen Williams, Buckler grandmothers, Smith line). Nearest real
  mentions: Jane Jenkins, resident servant at Great House Farm 1881;
  two resident servants 1871 — family kept servants, no family woman
  recorded as one. Same-name traps recorded, not merged.
- First cells queued: (1) Leckwith registers 1800–1840, Jenkins/
  Williams/Mathew baptisms-marriages-burials; (2) Bonvilston Williams
  1780–1830; (3) Esther Reynolds marriage + 1911/1921 census;
  (4) Mary Morgan of Lower Penarth — baptism/parents; (5) Buckler
  Yorkshire origin — Frederick's parents (placeholder GAP-0002/0017);
  (6) Billy's five sisters — names/dates from GRO/probate/press;
  (7) 23 CE- references into the centre so the slice reaches 42/42.

## Cell 1 — Leckwith registers 1800–1840 (Jenkins/Williams/Mathew) — swept 28 Dec 2026 08:28 GMT, blocked-queued
Denominator searched: held tree people.json + 9 overlays (83 people, slice 19/42, check_tree OK); slice.json text (Amelia/Jenkins/Mathew/Bonvilston 0 hits, Leckwith 3); memory (Mary Godfrey chain 22/26 Dec, Pwllypant + seamstress closed cells); free web exact-name searches for Amelia Jenkins/John Williams/Bonvilston/Leckwith 1824, Edward Jenkins/Rachel Mathew/Ynyston, John Williams baptism Leckwith c.1828, FamilySearch Leckwith.
Result: no new person/link. Grades unchanged: Rachel Mathew m. Edward Jenkins = testimony; Amelia Jenkins m. John Williams = candidate (John Williams of Bonvilston m. Amelia Jenkins, Leckwith, 27 Apr 1824, Hardwicke index transcript only, original unread; Amy d.1864 = Amelia unproved, not merged); John II b. Leckwith c.1828 parents unproved.
Coverage found (why free sweep cannot close cell): Glamorgan FHS Baptisms Index covers Leckwith 1724–1881 and Burials Index Leckwith St James 1724–1880, but Master Indexes are members-only — https://www.glamfhs.org.uk/baptisms-index-coverage and https://www.glamfhs.org.uk/component/sppagebuilder/?view=page&id=22 ; Hardwicke Marriage Index Glamorgan 1754–1837 is 35.19% complete, Leckwith St James page carries no entry list in fetched text — http://www.tinstaafl.co.uk/eandwhmi/glamorgan/index.htm and http://www.tinstaafl.co.uk/eandwhmi/glamorgan/church%20pages/leckwith.htm ; FamilySearch Wales, Glamorgan, Parish Register Marriages 1837–1923 includes Leckwith but postdates the 1824 candidate — https://www.familysearch.org/en/search/collection/1392564 . Original registers at Glamorgan Archives / NLW per GlamFHS page above. No pay/contract used.
Settling records (unchanged, now precisely routed): Leckwith marriage register original 27 Apr 1824 (witnesses/parishes/signatures, banns vs licence); Leckwith baptism c.1828 John son of John (mother named?); Amelia Jenkins baptism c.1795–1805 naming parents (Edward/Rachel?); Rachel Mathew–Edward Jenkins marriage c.1790–1810 Leckwith/Llandough/Penarth; Leckwith burials 1800–1840 Jenkins/Mathew/Williams.
Unknowns queued exact (no prompt this run): append to existing amalgamated HubSpot drafts to Glamorgan Archives and to Glamorgan FHS (existing record-request issue https://github.com/unclehowell/bucklerfamily-estate/issues/280) — clarification + label-vs-contents check on Leckwith register volumes/index entries above, preservation request, officer identification. Gate applies, nothing sent. Queue file: ~/workspace/goals/buckler-family-estate-research/hidden_files/familytree-dragnet-cell1-queued-2026-12-28.md
Next cell: (2) Bonvilston Williams 1780–1830.

## Expansion, owner 28 Dec 2026 20:27 GMT
"Do for everyone. We need to capture all details." Free-index capture
expands to every person — Catherine first, then all tree/catalogue
persons within scope — graded proved/candidate/testimony, sourced,
living initial + birth year only publicly, nothing paid. Confirmed
details fold into the tree as batches land; unconfirmed stay gaps,
never resolved by guesswork.
