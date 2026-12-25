# Version 6 — Copernicus Workspace frame-blocking fix

## What changed
- The four grey/broken iframes have been **removed** from `copernicus.html`.
- Original Copernicus portals are still linked prominently in each panel and retain any specified region coordinates where supported.
- Four independent browser-rendered local preview panels now request public Open-Meteo data (no API key):
  1. ERA5 historical monthly temperature climatology (1991–2020).
  2. One HighResMIP climate model annual temperature projections (2020–2049; `EC_Earth3P_HR`).
  3. Recent local daily temperature from the Open-Meteo Forecast API (weather context; NOT the global Copernicus Climate Pulse product).
  4. Recent apparent-temperature maximum (NOT UTCI or official Thermal Trace output).
- Changing the selected J&K point updates source-tool URLs and native preview requests.
- Error states explain when data cannot load; no imaginary measurements are displayed.
- Existing website files, `climate.html`, `CNAME`, analytics and publications are preserved.

## Important scientific limits
- The selected coordinates are **point-grid estimates**, not area-weighted Jammu & Kashmir averages.
- The source portals are external; original Climate Atlas and Pulse cannot be restricted to J&K by simply changing the URL or map center.
- Independent preview data should not be cited as Copernicus Atlas, Climate Pulse or Thermal Trace products.
- Live API results have not been verified from this offline testing environment.
- Some API free-tier access has usage/licence restrictions, particularly for commercial sites. Check https://open-meteo.com/en/terms.

## Update on GitHub
1. Keep the working site as a backup or a GitHub tag before changes.
2. Upload **just these three files** to the corresponding paths in the repo to fix the integration without replacing other website pages:
   - `copernicus.html`
   - `assets/copernicus.js`
   - `assets/copernicus.css`
3. Commit changes and verify the Pages workflow is green.
4. Reload `https://majidfarooq.info/copernicus.html` with Ctrl+Shift+R.

Optional: upload the entire Version 6 ZIP to replace all website files if your live site matches Version 5. If you have made additional custom edits since Version 5, upload **only these three changed files** to preserve your edits.
