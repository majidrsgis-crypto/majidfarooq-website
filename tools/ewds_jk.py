#!/usr/bin/env python3
"""Retrieve a small CEMS GloFAS v5 historical subset and publish public chart JSON.

Authentication is ONLY from the GitHub Actions secret EWDS_API_KEY.
No token is ever written to the output, source or logs.
This script does not forecast floods or generate J&K UT-wide statistics.
"""
from __future__ import annotations

import calendar
import datetime as dt
import json
import os
import sys
import tempfile
import zipfile
from pathlib import Path


# Selected J&K UT reference points, not basin station coordinates.
LOCATIONS = {
    "srinagar": ("Srinagar", 34.0837, 74.7973),
    "jammu": ("Jammu", 32.7266, 74.8570),
    "anantnag": ("Anantnag", 33.7311, 75.1487),
    "baramulla": ("Baramulla", 34.1980, 74.3620),
    "kupwara": ("Kupwara", 34.5262, 74.2546),
    "doda": ("Doda", 33.1470, 75.5450),
    "poonch": ("Poonch", 33.7730, 74.0920),
    "kishtwar": ("Kishtwar", 33.3140, 75.7670),
}
# This is a retrieval bounding box, not a J&K administrative boundary.
BBOX = [35.15, 73.55, 32.10, 76.15]  # north, west, south, east
DATASET = "cems-glofas-historical"
URL = "https://ewds.climate.copernicus.eu/api"
OUTPUT = Path("data/ewds-jk.json")


def public_grid_time_series(field, name: str, lat: float, lon: float, year: int, month: int):
    """Sample the nearest GloFAS GRID CELL. This is not a gauged river station."""
    import numpy as np
    import pandas as pd

    coord = {c.lower(): c for c in field.coords}
    lat_name = coord.get("latitude") or coord.get("lat")
    lon_name = coord.get("longitude") or coord.get("lon")
    if not lat_name or not lon_name:
        raise ValueError("Dataset lacks latitude/longitude coordinates")

    lon_field = lon % 360 if float(field[lon_name].max()) > 180 else lon
    point = field.sel({lat_name: lat, lon_name: lon_field}, method="nearest")
    # Keep only time dimension. Some outputs have singleton ensemble/height dimensions.
    point = point.squeeze(drop=True)
    if "valid_time" in point.coords:
        tcoord = point["valid_time"]
    elif "time" in point.coords:
        tcoord = point["time"]
    else:
        raise ValueError("No model time coordinates in GloFAS response")

    values = np.asarray(point.values).reshape(-1)
    times = np.asarray(tcoord.values).reshape(-1)
    if len(values) != len(times):
        raise ValueError("Model values/time dimensions do not align")

    rows = []
    for value, t in zip(values, times):
        if not np.isfinite(value) or value < 0:
            continue
        date = pd.to_datetime(t, errors="coerce")
        if pd.isna(date) or date.year != year or date.month != month:
            continue
        rows.append((str(date.date()), round(float(value), 3)))
    rows = sorted(set(rows), key=lambda r: r[0])
    if not rows:
        raise ValueError(f"No valid modelled discharge values at {name}")
    return {
        "id": name.lower(),
        "name": name,
        "latitude": lat,
        "longitude": lon,
        "method": "Nearest GloFAS hydrological model grid cell (not a river gauge)",
        "time": [r[0] for r in rows],
        "discharge": [r[1] for r in rows],
    }


def select_discharge_field(path: Path):
    """Identify a discharge variable from downloaded GRIB (name can differ by version)."""
    import cfgrib

    datasets = cfgrib.open_datasets(str(path), backend_kwargs={"indexpath": ""})
    if not datasets:
        raise ValueError("No GRIB datasets decoded")
    for dataset in datasets:
        for key, field in dataset.data_vars.items():
            has_space = ("latitude" in field.coords or "lat" in field.coords) and (
                "longitude" in field.coords or "lon" in field.coords
            )
            is_discharge = ("dis" in key.lower() or
                            "discharge" in str(field.attrs).lower() or
                            "m**3 s**-1" in str(field.attrs).lower() or
                            "m3 s-1" in str(field.attrs).lower())
            if has_space and is_discharge:
                return field
    raise ValueError("Discharge variable not found in the GRIB data; check current dataset metadata")


def main():
    token = os.environ.get("EWDS_API_KEY", "").strip()
    if not token:
        sys.exit("EWDS_API_KEY GitHub Actions secret not configured. No credential is stored in the website.")
    try:
        year = int(os.environ.get("EWDS_YEAR", "2025"))
        month = int(os.environ.get("EWDS_MONTH", "8"))
        ndays = int(os.environ.get("EWDS_DAYS", "7"))
        if year < 1979 or year > dt.datetime.now(dt.timezone.utc).year or not 1 <= month <= 12:
            raise ValueError("Invalid year/month")
        ndays = min(max(2, ndays), calendar.monthrange(year, month)[1])
    except ValueError:
        sys.exit("Invalid EWDS_YEAR, EWDS_MONTH or EWDS_DAYS")
    dates = [f"{d:02d}" for d in range(1, ndays + 1)]

    # Official v5 GloFAS request fields as of December 2026. The archive changes
    # over time: if it rejects a selector, use the dataset's 'Show API request'.
    request = {
        "system_version": ["version_5_0"],
        "hydrological_model": ["lisflood"],
        "product_type": ["consolidated"],
        "variable": "average_river_discharge_in_the_last_24_hours",
        "timespan": ["time_mean"],
        "year": [str(year)],
        "month": [f"{month:02d}"],
        "day": dates,
        "area": BBOX,
        "data_format": "grib",
        "download_format": "unarchived",
    }
    import cdsapi
    with tempfile.TemporaryDirectory(prefix="glofas-jk-") as temp:
        target = Path(temp) / "ewds-download.grib"
        # cdsapi may log job details; never include the token in log output.
        client = cdsapi.Client(url=URL, key=token, quiet=True, progress=False)
        try:
            client.retrieve(DATASET, request, str(target))
        except Exception:
            raise SystemExit("EWDS download unsuccessful: check dataset licence, selectors, API availability and secret. Secret withheld from logs.")
        if not target.exists() or target.stat().st_size == 0:
            sys.exit("EWDS returned an empty download")
        if target.stat().st_size > 150_000_000:
            sys.exit("EWDS data exceeds 150 MB safety threshold. Narrow the request.")
        if zipfile.is_zipfile(target):
            with zipfile.ZipFile(target) as z:
                names = [n for n in z.namelist() if n.lower().endswith((".grib", ".grb", ".grib2", ".grb2"))]
                if not names:
                    sys.exit("EWDS zip has no decodable GRIB file")
                name = names[0]
                z.extract(name, temp)
                target = Path(temp) / name
        try:
            field = select_discharge_field(target)
        except Exception:
            raise SystemExit("The GloFAS GRIB structure is not compatible with this parser. Check latest field metadata; no invented values will be published.")
        rows = []
        for slug, (label, lat, lon) in LOCATIONS.items():
            try:
                item = public_grid_time_series(field, label, lat, lon, year, month)
                item["id"] = slug
                rows.append(item)
            except Exception:
                print(f"Skipped {label}: no validated grid-cell series.")
        if not rows:
            sys.exit("No validated GloFAS location series were available. Existing published JSON was left unchanged.")
        payload = {
            "status": "ready",
            "generated_at": dt.datetime.now(dt.timezone.utc).isoformat(),
            "source": "CEMS Early Warning Data Store / GloFAS v5 historical",
            "dataset": DATASET,
            "dataset_url": "https://ewds.climate.copernicus.eu/datasets/cems-glofas-historical",
            "product_type": "consolidated",
            "variable": "average_river_discharge_in_the_last_24_hours",
            "unit": "m3/s",
            "period": f"{year}-{month:02d}-01 to {year}-{month:02d}-{ndays:02d}",
            "retrieval_bbox": BBOX,
            "scope": "Point-grid samples at J&K UT reference locations; download bbox includes adjacent territories",
            "caution": "Modelled river discharge, not gauged data, flood forecasts or official warnings",
            "places": rows,
        }
        OUTPUT.parent.mkdir(parents=True, exist_ok=True)
        OUTPUT.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf8")
        print(f"Published {len(rows)} point-grid series for {payload['period']}; API token not stored.")


if __name__ == "__main__":
    main()
