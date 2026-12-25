# Four-window Copernicus workspace

The website includes a four-window interface at `copernicus.html` and a link from `climate.html`.

## Important embedding restriction
These are Copernicus-owned third-party applications. Browsers enforce source-side `X-Frame-Options` or CSP `frame-ancestors` policies. We could not verify individual production embedding permissions. If an iframe is blocked, use **Open original**: there is no legitimate client-side workaround for a restriction imposed by the provider.

## Geographic handling
- ERA Explorer: URL `lat`, `lng`, `zoom` and requested display parameters, initial centre Srinagar 34.04, 74.85.
- Thermal Trace: date 2026-12-20 and UTCI settings from supplied URL, with original Brussels coordinates replaced with Srinagar.
- Climate Atlas: default official app because a confirmed J&K saved view URL was not supplied. In the app, draw or select the desired regional polygon and save/share the generated link if supported.
- Climate Pulse: global monitoring, not J&K-only values.

Selecting a city changes point/map-centre coordinates, not the spatial extent of a district polygon or UT aggregate.

## Source attribution
Source tools are from the Copernicus Climate Change Service implemented by ECMWF. The four-window interface is independently assembled and is not an official Copernicus product.
