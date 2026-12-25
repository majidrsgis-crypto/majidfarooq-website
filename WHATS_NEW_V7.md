# Version 7 — All Climate Dashboards on One Page

- `climate.html` now contains the existing J&K historical/future/deep-dive explorer, the regional reference map, four **native, independently rendered** Copernicus-linked climate panels, and the CEMS EWDS/GloFAS hydrological panel below.
- `copernicus.html` redirects visitors to `climate.html#jk-copernicus`.
- Four panels use public Open-Meteo endpoints; they are not iframes of official Copernicus applications and are not presented as original C3S data displays.
- The EWDS panel reads `data/ewds-jk.json`; initially it correctly says “Not connected.” The private token is never present in HTML, JS, CSS, data, docs or ZIP.
- `.github/workflows/ewds-jk.yml` and `tools/ewds_jk.py` implement an opt-in GitHub Actions GloFAS data retrieval step. It requires a regenerated `EWDS_API_KEY` repository secret, dataset licence acceptance, and manual workflow dispatch.
- **Do not commit API tokens anywhere.** The token supplied in chat should be rotated before use.
- Modelled river flow at a grid cell is not an in-situ gauging-station observation, flood warning, district mean or J&K UT-wide result.
- All existing pages and GoDaddy `CNAME` are retained. GitHub Pages continues to deploy from `main` / `(root)`.
