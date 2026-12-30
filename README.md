# H5-Kyudaiguide — Kyushu University four-campus guide & interactive map

**English** · [日本語](README.ja.md) · [简体中文](README.zh.md)

## Four-campus update · 2026-12-30

[Guide](https://hanbinglei.github.io/H5-Kyudaiguide/guide/) · [Map](https://hanbinglei.github.io/H5-Kyudaiguide/guide/?campus=ito&lang=en#map) · [Data and checks](content/README.md)

[Community Q&A](https://hanbinglei.github.io/H5-Kyudaiguide/guide/?campus=ito&lang=en#community) shows a dated snapshot of public questions and answers. Web contributions go to the editors for review. WeChat points remain in the mini program. The 48 campus guides and 7 features are available in Chinese, Japanese, English, Korean and Spanish. New translations include machine translation. Check the Chinese original and official notices for important details.

Choose Ito, Hospital, Ohashi or Chikushi. Each campus has 12 Chinese guides, searchable by task or section. The original 18 multilingual articles and their links remain available. The map uses the selected campus’s buildings, facilities and walking network. Detailed 3D, classroom and bus features are specific to Ito.

Dining, library and pool information comes from dated snapshots. Check linked notices for changes. The special Showa timetable covers 30 December 2026 through 3 January 2027 in Japan. Checklist progress stays in the browser.

> A multilingual, offline-capable **campus guide + interactive map** for four Kyushu University campuses —
> and an open **pipeline** you can port to any campus that publishes an official map PDF.
> For international students and freshmen: find classrooms, offices and facilities, check buses,
> get walking routes, read living guides — no app, works offline.

- 📦 Offline single file (double-click to run, shareable over WeChat/LINE) — [`dist/kyudaimap-offline.html`](dist/kyudaimap-offline.html) (9.9 MB, zero network requests)

The online Ito map loads [KyudaiCampusMap](https://hanbinglei.github.io/KyudaiCampusMap/?lang=en) directly, so its updates appear in the guide. Search for a classroom, locate a dining hall from its card, or open a planned route in a new tab. Switch to the backup map for the Showa Bus New Year timetable. The other three campuses, the Ito backup and the offline build still use `h5-mvp/app.html`.

 Right-drag or Ctrl-drag to rotate and tilt the campus. Search a classroom number to open its floor plan and start a walking route to its building.

---

## Recent updates — 2026-10-07

- Expanded existing guides with university-sourced procedures: certificates and eligibility, student-card replacement, SSO-KID / Wi-Fi, printing, library borrowing, university software, moving, dormitory repairs and first-time sports use.
- Updated the newcomer section and calendar with the JTCs autumn registration / online-test period (October 16–21). The expired daily-life support bus now directs readers to the transport guide.
- Added searchable indoor facilities, including the gym and pool, with source links and confirmed usage conditions. Map markers locate buildings, not indoor entrances; dated opening hours should be checked against current facility notices.
- Improved long-article structure and mobile readability. The latest review corrected recovery-email requirements, student-card access-permission steps, sports-use hours and the placement of campus activities within the life guide.

This is an independently maintained student project, **not an official university service**. University sources are linked in the guide; campus- or student-status-specific rules are not universal. The H5 map focuses on **Ito Campus**; the WeChat Mini Program is maintained separately, including its multi-campus content. These updates do not mean that H5 offers maps for all four campuses.

Found a mistake? Use the guide's feedback button or [open an issue](https://github.com/hanbinglei/H5-Kyudaiguide/issues). If it helps you, a GitHub Star makes the project easier for other students to find. [Full commit history](https://github.com/hanbinglei/H5-Kyudaiguide/commits/main/).

---

## Two identities

1. **A finished product** — a working map and guide for KU Ito Campus, usable right now.
2. **A method** — a full pipeline that turns "official map PDF + open data" into an offline interactive
   campus map. Swap the data source and control points and the code barely changes — you get
   **a map for your own school** (see [Porting to your school](#porting-to-your-school)).

## Features

### 📖 Guide (`guide/`, static H5)

A read-only H5 build of the campus guide — four content tabs plus faculty links. No account, no server:

- **Original multilingual collection** — **18 articles** across 12 categories (arrival, residence, dormitories & housing, banking, phone & internet,
  academics & scholarships, part-time work, medical, transport, life tips, shopping, emergency), rendered from local
  content blocks. Includes a **newcomer timeline** that strings the scattered procedures into the order
  you actually have to do them.
- **Calendar (村暦)** — academic-year & holiday calendar (Cabinet Office public holidays + KU academic calendar).
- **Map** — embeds the interactive map below.
- **History** — recently viewed guides (localStorage).
- **Faculty sites (官网)** — one-tap links to all **12 undergraduate schools + 21 graduate schools**,
  each with a campus tag, sourced from KU's official faculty index.
- **Status bar** — today's visitor count · days until the next campus event · Fukuoka weather · your own
  reading progress. **Every item degrades silently**: if a source is unavailable that item alone is hidden,
  never an error and never a blank.
- **Sources section** — every article ends with the original links it cites, grouped into official/public
  bodies vs. other, collapsed by default. All external links are collected from the rendered DOM, so they
  are localised along with the article.
- **Feedback & correction** — a form at the end of each article plus a floating button while reading.
  Submissions go to a Google Apps Script endpoint (writes a Sheet + sends notification mail); the entry
  point is recorded so the maintainer can see which button was used.
- **Installable & offline-capable** — cached guide content can be read offline after a successful online load; external websites, live weather and feedback submission still require a connection.
- **5 languages for the original articles** (zh / ja / en / ko / es), including article bodies; translation completeness and block structure are checked automatically. The standalone map supports 7 languages.

**Search** is four layers — literal → alias → fuzzy → **CJK bigram fallback** — with an IDF-weighted
coverage score deciding what even counts as a result. Real-phrasing queries (「怎么开银行账户」,
「風邪をひいたら」) are part of the regression suite, not just keyword lookups.

### 🗺️ Map (`h5-mvp/`)

Indoor-facility search now covers 41 verified directory entries (35 new, 6 enriched existing records), including training rooms, the pool, SALC, QREC BasE, and library study/printing areas. Building popups expose an expandable facility list. Markers locate the parent building, not indoor entrances or routes. Update `h5-mvp/data/indoor-facilities.json`, then run `node tools/build_indoor_facilities.js` and `node tools/test_indoor_facilities.js`; the OSM generator also invokes this merge step.

- **Search** (single box, fuzzy fallback so it never goes blank)
  - 84 buildings (official numbers + trilingual labels) · 136 classrooms (`2304` / `A-101` / `工学部第5講義室`)
  - **21 offices** (dept → building → floor → room, e.g. "International Student Section · Center Zone Bldg 4, 4F, Rm 401")
  - 11 off-campus schools (found, but only their campus is shown — not routed, so you don't travel for nothing)
  - 238 facilities: canteens / shops / ATM / toilets / **AED / parking / gates / entrances**, including 41 official indoor-directory entries
- **Intent queries**: type "where is the canteen / 食堂はどこ / where is toilet" → listed by distance and
  pinned on the map (7 languages, accent-insensitive)
- **Showa Bus** — Tap a stop for upcoming departures, destinations and boarding points. Scheduled departure icons appear at matched poles. Services with an unconfirmed pole remain in the timetable. The bus button plays a route demo.
- **Classroom directions**: search `2304` or `W2-305`. Walking directions end near the building. For 53 verified classroom records in Center 1 and 2, the room card also highlights the relative position on that floor offline. Selected rooms link to university floor plans online.
- **Walking navigation**: A* route within the mapped walking network (OSM network, 4,411 nodes, step-weighted),
  with a "for reference only" disclaimer on first use
- **7 languages**: zh / ja / en / ko / hi / es / fr, instant switch, preference saved locally
- **Location**: 📍 GPS point auto-used as route start (graceful prompt where the browser restricts it)

## Quick start

```bash
# any static server pointed at the repo root
npx http-server -p 8123 .
# open http://localhost:8123/guide/   (or /h5-mvp/app.html)
```

**GitHub Pages**: host from the repo root and access `https://<username>.github.io/H5-Kyudaiguide/guide/`.
The offline single file `dist/kyudaimap-offline.html` can also be downloaded and shared with no server at all.

---

## Quality gates (`tools/`)

Nothing here is eyeballed, and the checkers themselves are versioned. Every change runs through:

| Checker | What it guards |
|---------|----------------|
| `check_dom_ids.js` | every DOM id referenced from JS actually exists |
| `check_body_i18n.js` | zh/ja/en/ko article bodies have identical structure (block ids, counts, URLs, phone numbers) |
| `check_nav_i18n.js` · `check_cunli_i18n.js` · `verify_cunli_nameof.js` | nav & calendar translations complete in all languages |
| `check_newcomer_zone.js` | every deep link in the newcomer timeline resolves to a real section |
| `check_claims.js` | every claim in the ledger is still referenced |
| `check_readability.py` | readability budget (bold runs per paragraph, list-item length, table size, elements per heading) |
| `audit_i18n_full.py` | text that bypasses `t()` — hardcoded CJK, `aria-label`/`title` attributes, dict drift |
| `audit_subjective.js` | sentences asserting something without a source |
| `bench_search.js` · `probe_real_queries.js` | search regression: ranking, plus recall/precision on real phrasings in 4 languages |
| `test_pulse.js` · `test_sources.js` · `test_feedback.js` | module behaviour (79 assertions in the feedback module alone) |

**Build reproducibility**: `guide/js/data-articles.js` is generated from `content/*.json`. CI re-runs the
build and requires an empty diff — so 「edited content but forgot to rebuild」 fails loudly instead of
shipping stale content.

**Content discipline**: every figure carries its source; anything that cannot be sourced is left out
rather than invented. The pipeline that enforces this is described under Limitations.

---

## Three portable core techniques

What's worth studying here isn't "this KU map" but three approaches that are reusable elsewhere:

### ① Official vector PDF → latitude/longitude (local georeferencing)

Official campus maps are often PDFs whose coordinates are illustration coordinates, not geographic ones.
Approach: extract the building-number symbols from the PDF → use a set of "number ↔ known lat/lng" control
points to run **MLS (Moving Least Squares) local affine interpolation** → any PDF point yields a lat/lng.
Residual **median 2.8 m** (building-level reliable). The same method also extracts AED / parking / gate symbols.
→ `tools/extract_markers.py` · `georef_assign.py` · `extract_facility_icons.py`

### ② Public timetable → structured data → pure-frontend animation

Scraped 3 lines / 226 runs of the official Showa Bus timetable hosted on NaviTime (Jina Reader to fetch pages
+ regex, using the `day=` link parameter to tell weekday / Sat / Sun-holiday apart), paired with the Cabinet
Office public-holiday table. The frontend estimates vehicle positions **purely from the timetable + Tokyo
time** — zero live requests, works offline — and handles the two traps of **Obon special timetables** and
**past-midnight last runs**.
→ `tools/build_bus_schedule.py` · `build_bus_routes.py` · `build_jp_holidays.py`

### ③ Offline single-file build

Inlines Leaflet + the vector basemap + all data into one HTML; `loadData()` is dual-mode (inline first,
else fetch). The build validates and embeds each dataset requested by the map. Output is 9.9 MB, double-click to run.
→ `tools/build_offline.py`

**A principle throughout**: prefer missing over made-up. Only fill what can be derived deterministically
(classroom floor inferred from its number); anything without a reliable source is left blank, never
invented (8 AEDs on farms / unnamed buildings were left unplaced, 17 official-number gaps were not guessed).

---

## Data pipeline (`tools/`, re-runnable after an official map or OSM update)

| Script | Output | Notes |
|--------|--------|-------|
| `extract_markers.py` / `georef_assign.py` | markers / assignments.json | PDF number extraction + MLS georeferencing (basis of ①) |
| `rebuild_geojson.py` + `merge_relations.py` | osm-buildings.geojson | OSM building outlines (**way + relation**, joined buildings are relations) |
| `build_annotations.py` | annotations-claude.json | Trilingual building labels + POIs |
| `build_classrooms.py` | classrooms.json | Classroom library (official lecture-room pages + Eng./IMI PDFs) |
| `extract_facility_icons.py` + `merge_official_extras.py` | facilities.json | Facility points (ATM / shop / WC / AED / parking / gate; AED matched to building centroids) |
| `build_offices.js` + `offices-src/*.draft.json` | offices.json | Offices (drafts → folded faculty aliases; re-runnable with `node`) |
| `build_bus_schedule.py` / `build_bus_routes.py` / `build_jp_holidays.py` | bus-*.json / jp-holidays.json | Bus timetable / route / holidays (②) |
| `build_graph.py` | route-graph.json | OSM walking network → A* graph |
| `build_categories.py` / `build_boundary.py` / `build_basemap.py` | (coloring / campus boundary / offline basemap) | UI data layer |
| `build_offline.py` | dist/kyudaimap-offline.html | Offline single file (③) |

Annotation tool: `h5-mvp/osm-clean.html` (click a building → enter trilingual names → export JSON).

## Data sources & licensing

| Data | Source | License / note |
|------|--------|----------------|
| Building outlines / network / facilities | OpenStreetMap | ODbL, attribution "© OpenStreetMap contributors" required |
| Building numbers / icon georef source | KU official map PDF | Copyright Kyushu University; used only as a georef reference, original not redistributed |
| Bus timetable | Showa Bus (NaviTime) | Factual info; note source and fetch date; official site is authoritative on changes |
| Public holidays | Cabinet Office "national holidays" CSV | Public data |
| Office info | Compiled from KU official sites | Each entry carries source/confidence (see drafts) |
| Faculty site links | KU official faculty index | Fetched 2026-08-24; each links to the unit's own official site |

> ⚠️ **Official PDFs / map images are NOT in this repo** (copyright Kyushu University, not redistributed).
> The pipeline's `ITO_1_Eng.pdf`, `kyudai_map_Ito_E_2026.pdf`, etc. must be obtained from KU's official
> site and placed in the repo root — see "Bring your own data sources" below.
> Code is MIT; data follows each source's license (OSM-derived parts are bound by ODbL — see
> [DATA-LICENSE.md](DATA-LICENSE.md)).

### Bring your own data sources

These files are not shipped with the repo for copyright reasons; download them from KU's official site and
place them in the repo root (keep the filenames) to re-run the pipeline:

| File | Purpose | Where |
|------|---------|-------|
| `ITO_1_Eng.pdf` | Building-number / icon georef source (core of ①) | KU official Ito Campus map (English) |
| `kyudai_map_Ito_E_2026.pdf` | Transport / surroundings map | Same |
| `mech-lecture.pdf` / `west1-layout.pdf`, etc. | Eng. faculty classroom layouts | Faculty sites |

> The **online / offline single-file** builds (`h5-mvp/app.html`, `dist/`) need none of these PDFs — the
> data is already extracted into `h5-mvp/data/`. Only re-running the `tools/` extraction/georef scripts needs them.

## Porting to your school

1. Replace `ITO_1_Eng.pdf` with your school's official map PDF, and rebuild the `markers` + `assignments`
   control points (①).
2. Use `rebuild_geojson.py` to fetch OSM buildings for your campus bbox; record names with `build_annotations`.
3. Fill classroom / office / bus data via `*.draft.json` + the `build_*` scripts.
4. Run `build_offline.py` for the offline single file.
   — The frontend `app.html` barely changes; what changes is `data/` and a few control points.

## Limitations (honestly)

- **Search precision is uneven across languages.** Recall on real-phrasing queries improved from 54% to 92%
  after adding query-side stopword filtering, partial-match coverage and CJK bigram fallback. But Japanese
  phrasings can still return 9–16 of 17 articles — the next step is per-language scoring, not another
  threshold.
- **English vocabulary gaps**: a query saying "sick" will not find a section that says "unwell".
  A synonym layer is still to come.
- **Browser checks are not physical-device acceptance.** The latest campus-services review was tested in desktop Edge at 320 / 375 / 430 px in all five guide languages. This is not verification on an iPhone or iOS Safari.
- **User feedback remains important.** Automated checks cannot establish whether a procedure is clear to readers or whether on-site arrangements have changed.
- **Drifts over time**: timetables change, buildings change. Data carries a `fetched` date and scripts are
  re-runnable — re-run periodically, don't treat it as static truth.
- Buses are **outbound only** (station → KU); return trips pending (`build_bus_schedule.py` with `updown=1`).
- The single-file HTML suits distribution, not multi-person contribution; it's closer to a "method sample +
  forkable template."
