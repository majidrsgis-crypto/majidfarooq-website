# Dr. Majid Farooq — research website / v4 J&K climate explorer

**Domain:** https://majidfarooq.info  
**Repository:** https://github.com/majidrsgis-crypto/majidfarooq-website  
**New dashboard:** https://majidfarooq.info/climate.html

## What was changed

The original v3 website is preserved with its homepage, published works, projects, research atlas, impact dashboard, blog and professional photographs. The `climate.html` page was rebuilt as an original **Jammu & Kashmir climate knowledge explorer** informed by the themes of the World Bank Climate Change Knowledge Portal (CCKP).

### Historical climate (1980–2025, user-selectable)
- Daily **ERA5 reanalysis**, retrieved from Open-Meteo for the selected settlement coordinate.
- Annual time series: mean temperature, mean daily max, annual rainfall sum, annual number of hot days, heavy-rain days and frost nights.
- Comparison of first and last 10 years of the selected period and a **descriptive** linear slope per decade (only when at least 10 valid years).
- Twelve-month seasonal climatology and monthly-anomaly heatmap.
- CSV download of returned and derived annual series.

### Future climate (1995–2049)
- Downscaled **HighResMIP** model daily output from Open-Meteo Climate API: MRI-AGCM3-2-S, EC-Earth3P-HR, MPI-ESM1-2-XR, or FGOALS-f3-H.
- Model-baseline (1995–2014) and late comparison periods (2031–2040; 2041–2049).
- Time series and period-comparison charts, CSV download.
- Explicit label: **single HighResMIP model**; **not** an SSP-based multi-model ensemble or World Bank CMIP6 J&K area average.
- This free API **ends in 2049**. SSP2-4.5/SSP5-8.5 through 2100 require an independently processed J&K extract from World Bank's gridded CCKP CMIP6 data.

### Deep dives
- Days with precipitation ≥20 mm (yearly count).
- Longest consecutive annual dry spell with precipitation <1 mm/day.
- Days with daily max ≥30°C.
- Nights with daily min <0°C.
- All values are calculated from the selected point-grid daily reanalysis; no future hazard probability, flood polygons, glacier losses, or district-level risk is inferred.

### Regional map
- Leaflet + OpenStreetMap reference markers for **12 locations only in Jammu & Kashmir UT**; no Ladakh locations.
- Selecting a marker updates the location input; the actual climate API values still require loading.
- GeoJSON export of point references.
- Reference point coordinates are approximate, not official boundaries or district-wide climate data.

## IMPORTANT: This is NOT a mirrored World Bank portal

The World Bank Climate Change Knowledge Portal supplies national / ADM1 / watershed and 0.25° gridded climate data, including CMIP6 projections to 2100 and more deep-dive variables. A **current J&K UT-specific area-weighted CCKP aggregate was not verified**. The project's currently integrated real-time charts **come from Open-Meteo**, not World Bank CCKP, and are restricted to the selected coordinate. This distinction is prominently disclosed on the web page. World Bank CCKP remains the authoritative source linked for further climate model and deep-dive datasets.

To reproduce more of World Bank's 2100 scenario graphs and regional maps rigorously, an explicit, verified **J&K UT boundary geometry** and processing of CCKP's global NetCDFs is required. Please consult `CCKP_JK_DATA_PIPELINE.md` for a recommended workflow. Do **not** substitute India-wide CCKP statistics for J&K-specific values or use a legacy J&K-and-Ladakh polygon without disclosing its scope.

## Install on your existing GitHub Pages site

No GoDaddy changes, no DNS changes, no new hosting and no backend are required.

1. Download and unzip `Majid_Farooq_Research_Website_v4_JK_Climate.zip` locally.
2. Open https://github.com/majidrsgis-crypto/majidfarooq-website → **Code** → **Add file** → **Upload files**.
3. Upload the **contents** of the extracted folder (not the ZIP itself), preserving paths. Replace older versions. At minimum, replace `climate.html` and `index.html`, and add `assets/climate-jk.css` and `assets/climate-jk.js`.
4. Commit changes, then check **Actions → pages build and deployment**.
5. Open https://majidfarooq.info/climate.html and refresh with Ctrl+Shift+R.
6. Try **Historical → Srinagar → Load**, **Deep dives**, **Future → Load**, and the **Map**. If one provider is rate-limited, the dashboard reports the error; it does not insert substitute data.

Keep the `CNAME` file (`majidfarooq.info`), the `assets` directory and `.nojekyll` intact.

## Sources

- [World Bank CCKP — India](https://climateknowledgeportal.worldbank.org/country/india)
- [World Bank CCKP — Download data / API](https://climateknowledgeportal.worldbank.org/download-data)
- [World Bank CCKP — Gridded NetCDF documentation](https://worldbank.github.io/climateknowledgeportal/README.html)
- [World Bank CCKP — India future climate trends](https://climateknowledgeportal.worldbank.org/country/india/trends-variability-projections)
- [Open-Meteo — Historical API](https://open-meteo.com/en/docs/historical-weather-api)
- [Open-Meteo — Climate / HighResMIP API](https://open-meteo.com/en/docs/climate-api)
- [OpenStreetMap copyright / attribution](https://www.openstreetmap.org/copyright)

Data and API provider terms apply. Open-Meteo's free hosting is subject to non-commercial use conditions and request limits. Source data is attributed on the dashboard; custom maps and charts are original.

### QA / boundaries of testing

Source files, references, JavaScript syntax, package structure and site relative links were checked before packaging. The development runtime blocks local browser navigation, and external CCKP / Open-Meteo responses could not be fetched in this runtime. Accordingly, **live API performance and end-to-end browser behavior remain to be validated after deployment**. All API failures are handled visibly without invented numbers.


## Version 5 — Copernicus four-window workspace (December 2026)

- New `copernicus.html`, `assets/copernicus.css`, `assets/copernicus.js`.
- `climate.html` links to the new workspace while preserving its original data explorer.
- Srinagar is the initial coordinate for ERA Explorer and Thermal Trace. Eight J&K reference locations can be chosen.
- Climate Atlas still needs an in-app J&K region selection; Climate Pulse remains global.
- The pages try standard iframe embedding only when requested. Copernicus may disallow embedding: each window has a guaranteed external-source link instead.
- Upload *all extracted files and directories* to the existing GitHub repo; your CNAME and DNS remain unchanged.
- This upgrade does not reproduce the Copernicus datasets or claim J&K-wide regional aggregates.
