# Dr. Majid Farooq — Research Website, v3

**Domain:** https://majidfarooq.info  
**Current GitHub repository:** https://github.com/majidrsgis-crypto/majidfarooq-website

## What's new in version 3

1. **Research Impact** (`impact.html`): CV-derived unique publication counts plus OpenAlex metrics obtained by querying ORCID `0000-0002-7813-3474`. Citation totals, indexed works and h-index are *only* displayed if the ORCID author record is uniquely matched; no fabricated fallback citations. Includes publication-year chart, citation-year chart and top cited indexed work links.
2. **Enhanced Research Atlas** (`atlas.html`): clickable Leaflet/OpenStreetMap map, publication/project filters, linked summaries, directory, export to GeoJSON and the existing KML. **Point coordinates are approximate reference locations; no study-area boundaries are represented.** The page degrades to the previous world SVG and location directory if Leaflet fails to load.
3. **Climate Data Explorer** (`climate.html`): user-selected location, 1980–2025 date range, annual temperature and precipitation time series, 12-month mean seasonal cycle, annual data table and CSV download, obtained from the Open-Meteo ERA5 Historical Weather API. Data are exploratory **gridded ERA5 reanalysis** — not station observations, formal climate trends or forecasts.
4. **Home and navigation:** three discreet homepage links to the data tools, with links also present in the mobile menu and footer. Original page structure, public biography, photos and bibliography are retained.

## Replace the deployed website on GitHub Pages

**Your domain and GoDaddy DNS do not need to change.** GitHub Pages can continue using `main` / `(root)` and `majidfarooq.info`.

1. Keep a backup of the current website ZIP.
2. Download and **extract** the full v3 ZIP on your computer. Do not upload the ZIP file itself.
3. Open https://github.com/majidrsgis-crypto/majidfarooq-website and choose **Code**.
4. Choose **Add file → Upload files**.
5. Open the extracted v3 folder. Select all contents inside it, including all `.html` files and `assets`, and drag them into GitHub's upload area. Keep the existing directory structure. When asked to replace same-named files, use the new ones.
6. Enter a commit message such as `Add impact dashboard, research map and climate explorer`, and choose **Commit changes**.
7. Open **Actions** and check that the `pages build and deployment` workflow finishes, then refresh https://majidfarooq.info with Ctrl+Shift+R.
8. Verify `/impact.html`, `/atlas.html` and `/climate.html`.

> If GitHub's web upload won't replace certain files as a batch, edit/replace those files individually within the repository, or use GitHub Desktop (commit then push). Do not delete the repository, remove the `CNAME` file or modify GoDaddy DNS.

### Full v3 file inventory

- `index.html` — homepage and three new portal links
- `impact.html` — new research impact interface
- `climate.html` — new ERA5 climate explorer interface
- `atlas.html` — enhanced interactive atlas
- `assets/impact.js` — OpenAlex fetch, caching and charts
- `assets/climate.js` — ERA5 fetch, calculations, charts and CSV export
- `assets/atlas-interactive.js` — Leaflet map, filters, location detail and GeoJSON
- `assets/style.css` — existing design plus tool styles and responsive layout
- `assets/locations.js` — sourced research reference locations
- `assets/works.js` — CV-derived publications
- All original `.html` content pages, portraits, CV, map geometry, icons, KML and navigation scripts
- `CNAME` — contains `majidfarooq.info`; **retain**
- `.nojekyll` — keep if included

## Data sources and accuracy

- [OpenAlex API](https://help.openalex.org/api/): author metrics depend on a **single exact ORCID match**. API queries are attempted client-side, and the result is cached in the visitor's browser for 24 hours. If unavailable, the CV archive remains visible, while citation-related fields show `—` instead of made-up data. OpenAlex and Google Scholar metrics should not be presented interchangeably.
- [ORCID](https://orcid.org/0000-0002-7813-3474): identity identifier used to match the OpenAlex author record.
- [Open-Meteo Historical Weather API](https://open-meteo.com/en/docs/historical-weather-api): non-commercial API access with rate limits, no embedded secret. Uses `models=era5` at `archive-api.open-meteo.com`, requesting `temperature_2m_mean,precipitation_sum` daily, GMT days. ERA5 is a roughly 0.25-degree grid; geographic selection is a **point query** (not gridded clipping or district-level extraction). Not a substitute for quality-controlled station data or robust trend analysis.
- [Leaflet](https://leafletjs.com/download) 1.9.4 via official integrity-pinned CDN; [OpenStreetMap](https://www.openstreetmap.org/copyright) tiles, with attribution and no bulk downloading. Basemap tile access requires internet and may be rate-limited.
- Personal publication and project summaries remain derived from the supplied CV. Bibliographic records may need occasional corrections as source databases evolve.

## Editing without a backend

- Add/correct research records in `assets/works.js`; keep the JSON array schema and unique `id` values.
- Change location descriptions or coordinates in `assets/locations.js`. Do not claim reference points are actual study boundaries.
- Edit climate location options in `climate.html` **and** the `config` object at the start of `assets/climate.js` to keep labels and coordinates synchronized.
- To add actual study polygons, prepare independently validated GeoJSON with attribution and metadata; do not convert approximate markers into polygons.
- There are no paid services or server secrets. If APIs become unavailable, fallbacks remain honest; consider a scheduled GitHub Actions workflow to cache OpenAlex snapshots in the future.

## Publish notes

- The custom domain must continue pointing to the four GitHub Pages A addresses and `www` CNAME. No DNS changes are involved in ordinary site updates.
- Google Scholar does not provide an official public citation-count API; only its profile link is displayed.
- Do not publish private contact details, students' information or non-public project coordinates.
- Font files are *not* bundled: Google Fonts are loaded from the public CDN. The site uses local serif/sans fallbacks if fonts are unavailable.

**Deployment check:** This package's local HTML references and JavaScript syntax have been checked. Client-side API availability depends on browser access, CORS and provider rate limits; no claim is made that a live citation metric has been verified for this author at build time.
