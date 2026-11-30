# ORD aircraft library draft

This is an initial 40-code, 12-family plan-view catalogue for the Aircraft Blueprint card. It targets the aircraft groups with the largest operational counts at O'Hare and draws blueprint-like overhead silhouettes with original, compact SVG geometry.

## Why these types

The Chicago Department of Aviation's June 2026 fleet-mix report lists average daily operations by broad aircraft type. The largest reported groups are B737 (711/day), E170/E175 (640/day), CRJ200/700/900 (498/day), and A319/320/321 (449/day). It also reports A220, B757, B767, B777, B787, B747, A330, and A350 operations. These are airport-wide operations, not an inbound-only ranking, and the report groups subtypes together.

The catalogue therefore prioritizes those families. It should be described as a representative ORD fleet set, not as a verified subtype frequency leaderboard.

## ICAO types covered

- Boeing 737 family: B736, B737, B738, B739, B37M, B38M, B39M
- Airbus A320 family: A318, A319, A320, A321, A19N, A20N, A21N
- Airbus A220: BCS1, BCS3
- Embraer E-Jets: E170, E75L, E75S
- Bombardier CRJ: CRJ2, CRJ7, CRJ9 (CRJ550 shares the CRJ700 planform)
- Boeing 757: B752, B753
- Boeing 767: B762, B763, B764
- Boeing 777: B772, B77L, B77W
- Boeing 787: B788, B789, B78X
- Boeing 747: B744, B748
- Airbus A330: A332, A333, A339
- Airbus A350: A359, A35K

## Geometry and licensing

The catalogue uses published lengths and wingspans from [Wingspan](https://github.com/anldrms/wingspan), whose project is MIT licensed. The SVG planform renderer in ord-aircraft-library.js is a new, simplified drawing implementation for the card; it does not copy Wingspan's source geometry generator. Include WINGSPAN-LICENSE with any redistribution of data or adapted portions.

The drawings are artistic top-down planform silhouettes, not engineering drawings. They intentionally simplify variant details such as winglets, engine nacelles, and sub-variant geometry. Unsupported codes should continue to use the card's existing family fallback.

## Integration handoff

The current card is a single JavaScript source file. Integration should:

1. Put this catalogue in the card's source path or prepend it during scripts/build.js.
2. Replace the generic planeDrawing(family, heading) call with HAAircraftBlueprintLibrary.draw(code, heading, model).
3. Add .engine styling to the card stylesheet.
4. Rebuild dist/HAAircraftBlueprint.js from the updated source.
5. Credit the Wingspan project in the repository README and keep WINGSPAN-LICENSE.

The repository's existing visual regression needs a Home Assistant/browser preview after integration; this file has not yet been pushed or exercised inside the HA card.

## Sources

- [Chicago Department of Aviation, June 2026 O'Hare fleet-mix report](https://www.flychicago.com/SiteCollectionDocuments/Community/AccessiblePDFs/Noise/O%27Hare/ANMS/Monthly%20Reports/ORD_ANMS_Report_June.pdf)
- [Wingspan aircraft catalogue and geometry notes](https://github.com/anldrms/wingspan)
- [Wingspan MIT license](https://github.com/anldrms/wingspan/blob/main/LICENSE)
