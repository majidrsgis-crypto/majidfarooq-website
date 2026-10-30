# World Bank CCKP: producing defensible Jammu & Kashmir regional climate maps and SSP projections

The current `climate.html` works on *selected coordinate values* from ERA5/HighResMIP via Open-Meteo. It is **not** the complete World Bank CCKP dataset republished for J&K. The following work is required before labelling charts and maps as **World Bank CCKP climate data for J&K UT**.

## 1. Define the precise geography

Obtain and version-control a verified, permitted-to-distribute polygon of the **current Union Territory of Jammu & Kashmir**, excluding **Ladakh**. Note the geometry source, publication date, boundary vintage, CRS, area and redistribution rights. For legally sensitive boundaries, defer to the appropriate official GIS layer and review map-use requirements. A centroid or a bounding-box crop is not a UT spatial average.

## 2. Obtain World Bank CCKP gridded products

World Bank CCKP publishes global netCDF via its openly accessible `s3://wbg-cckp/` data archive (and portal downloads). Relevant collections include `era5-x0.25`, `cru-x0.5` and `cmip6-x0.25` for historical observed-era and future climate projections. Consult the dataset metadata to choose exact variables, products, available SSPs, model ensemble and time windows. For projections, start with annual or 20-year `tas`, `pr`, `tasmax`, heavy-rain / extreme indicators as supported by official product names.

**Do not assume the J&K-and-Ladakh combined state from a pre-2019 administrative vintage is the present J&K UT.** Similarly, do not assume that a World Bank ADM1 code labelled in an external list precisely matches current boundaries without geometry review.

## 3. Regional statistics and gridded maps

Clip global netCDF to the region with a margin, then aggregate with both fractional polygon-cell intersection and latitude/area weights. World Bank's methodology emphasizes these two considerations and warns against naïve centre-of-pixel zonal statistics. For reproducibility document:

- Source file URLs, collection release, variables, units, date ranges and scenario/model/quantile.
- Geometry version and fractional-cell method; area-weighted mean for temperature, precipitation totals/temporal aggregations where appropriate.
- Treatment of missing grid cells, calendars, precipitation units, CF conventions and coastal/edge cells.
- Historical baseline (e.g., 1995–2014), 20-year projection windows (2020–2039; 2040–2059; 2060–2079; 2080–2099), uncertainty p10/p50/p90, and decadal trends only where statistically defensible.
- Validation against available in situ stations / IMD / official regional products where possible.

Generate compressed **static GeoJSON/JSON/PNG/COG** subsets for GitHub Pages, not multi-gigabyte netCDFs in browser JavaScript. If the source requires regular refresh, use a versioned GitHub Actions build with access to the public object store, no long-running backend.

## 4. Deep dives suitable for J&K

Priority: mean temperature, extreme hot/cold days, frost days, precipitation, 1-day and 5-day extreme rainfall, dry spells, climate-change emergence, snow / high-mountain indicators if a valid CCKP source is available. Glacier projections are model-driven and should not be inferred from air temperature alone. Flood inundation and landslide susceptibility require hydrology, terrain, soil, exposure, ground observations and hazard models, not simply climate indices.

## 5. Citing and reusing

- [World Bank — Climate Knowledge Portal](https://climateknowledgeportal.worldbank.org/)
- [CCKP Download Data / API](https://climateknowledgeportal.worldbank.org/download-data)
- [CCKP documentation and NetCDF archive](https://worldbank.github.io/climateknowledgeportal/README.html)
- [CCKP spatial aggregation methodology](https://climateknowledgeportal.worldbank.org/guidance-note)

CCKP datasets have stated reuse/licensing terms; credit the World Bank and the original source collection. Distinguish independently created charts from original World Bank figures and avoid suggesting official endorsement.
