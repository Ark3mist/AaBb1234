# EDTO CRZ

Offline web app for B737 engine-inop EDTO calculations. Bottom tabs: **CRZ | EDTO | PREP | REFS | SET**. REFS holds four sub-tabs: **REF | OMA | OMB | QRH** (deep links `#ref`, `#oma`, `#omb`, `#qrh` work).

One `index.html` (all CSS and app code inline) plus `perf.js` (chart data and calculations) and
`crz.js` (OFP parser, WGS84 route geometry, renomination maths). No build step. Hosted from the repo root on GitHub Pages.

## CRZ tab
- **Import OFP** (PDF or pasted text, read on the device only): departure, destination, cruise level, speed,
  route, every waypoint, wind table, EDTO alternates and the OFP's EDTO points.
- **Map:** route, waypoints and a 60 minute ring (420 NM, or the OFP's EEP distance) around each EDTO alternate, and faint rings for the other en-route adequate airports (ERA).
- **Renominate EDTO alternates:** type two airports; the rings, EEP/EXP, EDP and ETP are redrawn, and the FMC
  steps from the MAS "EDTO Basics & Procedures" handout are listed with the numbers to type
  (halfway fix, 90 degree line, EDP, then the into-wind shift to the ETP).
- Bundled data: `airports.js` (airportsdata, MIT), `world50.js` (Natural Earth), `wmm.js` (WMM2025, valid to 2030),
  `vendor/pdfjs` (Apache 2.0).


The ETP for the OFP's own alternates uses the OFP's critical case (the ETP row's speed schedule, e.g. DX = 1 engine, depressurised, 310 KIAS; its TAS; and its wind component to each airport), not the cruise wind. Airport distances are matched to the OFP: each EDTO row gives a planned distance to a named airport, and the mean difference from this app's airport reference point is applied to rings and distances. Each computed EEP/ETP/EXP shows the OFP's own point and the gap. The OFP table shows each point's COND code (DC, DX, 1X) and the ENRTE ALTNS weather suitability periods.
## PREP tab

The EDTO worksheet ("Prepare for ETOPS" sheet) in flight order: FMC set-up, take-off fuel and time, the ACARS free-text report (ATD, TOW, FOB, EEP, ETP, EXP, ETA) with a Copy button, fuel at EEP and ETP from current fuel, time and fuel flow, the prior-to-EEP check, engine-out blocks at EEP and ETP (gross weight and pressure altitude for fixed speed and LRC, with engine and engine + wing anti-ice, from OI.4.6), the briefing checklist, a diversion routing note that can be saved by name and loaded on a later flight (it survives Clear sheet), and a filled-in briefing script, and the last-hour crossfeed check. Saved in the browser until cleared.

## SET tab

Appearance, version and update check, clear all saved data, data sources and credits.

## REFS · REF
Short reference: EDTO terms, diversion strategies, the renomination steps and both critical fuel checks,
summarised from the MAS "EDTO Basics & Procedures" handout.

## REFS · QRH
The EDTO pages of the 737 QRH (OI.4.1 to OI.4.7) in flight order: before departure, before the EEP, the alternate
flow chart, re-nomination, the briefing, and monitoring. Includes the engine-inop altitude capability charts (OI.4.6,
with the CFM56-7B24 in-flight table) and the critical fuel chart (OI.4.7), drawn from the same data as the calculators.

## REFS · OMA
OM-A (Rev 10.3.0, 10 Mar 2026) EDTO policy in flight order: airports and minima, period of suitability,
fuel, crew preparation, before the EEP, and inside the EDTO segment. Paragraph numbers are shown.

## REFS · OMB
OM-B Supplementary B737 (Rev 05.3.0, 10 Mar 2026) Chapter 1 EDTO procedures and 15.1.1 APU MAINT blue light:
diversion strategy matrix, MEL/fuel/Hybrid EDTO, pre-flight and cockpit prep, 30-min-to-EEP check and APU split,
in-segment procedures, engine-failure/diversion execution, FMC programming, and training/currency.

## EDTO tab
- **Altitude capability:** ZFW, fuel on board, current UTC, ETA ETP, burn rate, ISA, anti-ice →
  time to ETP, fuel to burn, fuel remaining, gross weight at ETP, altitude capability (LRC and 310 KIAS).
- **Critical fuel:** distance, weight at critical point, wind, ISA, icing → engine-inop critical fuel.
- Data: B737-800, D6-27370-8H6-MAS OI.4.6 and OI.4.7 (1 Oct 2024). **737-8 has no data yet.**
- Linear interpolation only, never extrapolates. Altitudes round down to 100 ft, critical fuel up to 100 kg.

## Run locally
```bash
python3 -m http.server 8000
```

## Test
```bash
npm test
```

## Release
Bump the version in three places, all to the same value: `version.json`, `APP_VERSION` in `index.html`, `CACHE` in `sw.js`.

Users only get a release once it is on the branch GitHub Pages serves (`main`). Then:
- **On open, and when the app comes back to the front**, it checks `version.json` and, if newer, installs and switches to it by itself (a few seconds; inputs are kept).
- **Mid-use** it only shows "Update available"; a tap applies it.
- **Settings › Check for update** applies a newer version at once. If the new service worker cannot finish within a minute (bad file, bad link), it clears the old copy and loads the new version straight from the network.
- The service worker installs a version only when every file arrives (fetched with `?v=<version>`, so no CDN or browser cache can return an old copy), then serves that version's files from its cache, offline too.
