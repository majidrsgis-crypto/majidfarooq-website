# Set up secure EWDS data for the J&K Climate Explorer

## Why this is not an ordinary webpage API

`https://ewds.climate.copernicus.eu/api` is the **Copernicus Emergency Management Service (CEMS) Early Warning Data Store**, not the ERA Explorer, Climate Atlas, Climate Pulse or Thermal Trace user-interface API. It exposes downloadable datasets such as GloFAS historical modelled river discharge. Requests are authenticated and normally return archive files (GRIB/NetCDF) requiring geospatial processing. GitHub Pages is static and cannot keep a token private, so the data retrieval must run on GitHub Actions rather than directly in the browser.

The credential pasted into a chat is considered exposed. **Rotate/reissue it in your EWDS profile if the service permits; otherwise revoke the old token and use a new one.** Do not put it in HTML, JS, repository files, query strings, a commit message, or screenshots.

## One-time steps

1. Upload all V7 files to the `main` branch of `majidrsgis-crypto/majidfarooq-website`, retaining the `.github/workflows` folder, `tools` folder, and `data` folder.
2. Sign into https://ewds.climate.copernicus.eu/ and open [GloFAS historical dataset](https://ewds.climate.copernicus.eu/datasets/cems-glofas-historical?tab=download). Accept the **CEMS-FLOODS dataset licence** for your account. Confirm the current parameters using **Show API request code**. The code in this package uses the v5 request selectors documented in December 2026; the EWDS catalogue can change.
3. Open GitHub repository → **Settings → Secrets and variables → Actions → New repository secret**. Name the secret **`EWDS_API_KEY`**. Paste your **new private token**, not the token from chat. Save.
4. Open GitHub → **Actions → Refresh J&K GloFAS snapshot (EWDS)** → **Run workflow**. Select `main`, year e.g. 2025, month 08 and 7 days. The Action runs an authenticated, narrow-area request and converts the result to `data/ewds-jk.json`.
5. After the job succeeds and commits non-secret JSON, GitHub Pages will republish automatically from the `main` branch. Open `https://majidfarooq.info/climate.html#jk-ewds`.

## Important caveats

- Initial `data/ewds-jk.json` is explicitly **not configured**. No climate or discharge values are invented. The chart fills only after a successful real EWDS response.
- EWDS can reject new data requests if the account has not accepted the licence, version/selector values change, the API rate limits, or the data parser cannot decode the GRIB. In any of those cases the workflow fails without replacing the existing public data.
- Dataset requests are costly for large areas or long spans. This is a **manual dispatch**, not an automated daily service. The example retrieves 7 days of historical data at an approximate J&K bounding box and publishes 8 model grid-cell series for select J&K reference places, not a J&K UT polygon average.
- A model grid cell at a settlement may not correspond to a gauging station or the main river channel. The values are not for flood warnings or operational emergency alerts.
- No third-party Copernicus application's entire user interface is iframe-embedded. Each of the four companion panels uses independently sourced Open-Meteo previews and links to the original application.

## Deployment notes

To preserve the existing website, use the full V7 package or just the patch. Upload extracted **files and folders**, not the ZIP itself. Confirm `index.html`, `climate.html`, `copernicus.html`, `assets/`, `data/`, `tools/`, `.github/`, and `CNAME` are at the repository root. The custom domain remains `majidfarooq.info`. No GoDaddy DNS changes.

### Sources

- https://ewds.climate.copernicus.eu/how-to-api
- https://ewds.climate.copernicus.eu/datasets/cems-glofas-historical?tab=download
- https://confluence.ecmwf.int/spaces/CEMS/pages/242067432/EWDS+API
- https://docs.github.com/en/actions/security-for-github-actions/security-guides/using-secrets-in-github-actions
