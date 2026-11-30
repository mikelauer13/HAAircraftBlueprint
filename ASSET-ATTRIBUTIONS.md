# Aircraft artwork and asset attributions

This file records the provenance and licensing of aircraft artwork included in Aircraft Blueprint.

**Important:** Sources under "Evaluated sources — not bundled" are research leads, not approved assets included in this repository. Do not treat them as approved until the individual file has been reviewed and added to "Bundled assets."

## Bundled assets

No third-party aircraft drawings are currently approved or recorded as bundled assets.

Use one entry per bundled asset:

### [Aircraft/model] — [asset filename]
- **Local path:** `aircraft/...`
- **Original title:**
- **Creator/author:**
- **Source page:**
- **Direct source file:**
- **License:** exact name and version
- **License URL:**
- **Changes:** Unmodified / adapted
- **Modification details:**
- **Date checked:** YYYY-MM-DD
- **Required attribution:**
- **License evidence:**

## Evaluated sources — not bundled

### blueprint-svgs (Elivh612)
- **Repository:** https://github.com/Elivh612/blueprint-svgs
- **License stated by repository:** CC0 1.0 Universal
- **License file:** https://github.com/Elivh612/blueprint-svgs/blob/main/LICENSE
- **README:** https://github.com/Elivh612/blueprint-svgs#readme
- **Aircraft files observed:** Boeing 747-8 and Boeing 777-300 SVGs.
- **Status:** Candidate source only; this update does not copy any artwork.
- **Review note:** Recheck repository contents, individual file provenance, and CC0 applicability before importing. CC0 does not waive trademark or patent rights.

### Wikimedia Commons aircraft 3-view drawings
- **Collection:** https://commons.wikimedia.org/wiki/Category:Aircraft_three-view_drawings
- **Status:** Discovery source only; no individual drawing is approved here.
- **Review note:** Each file has its own description page and license. Verify the exact file, author, license version, attribution requirements, and any ShareAlike conditions.

### Bell 407 drawing candidates
- **Discovery page:** https://commons.wikimedia.org/wiki/Category:Bell_407
- **Status:** Not approved by this entry.
- **Review note:** Confirm the exact drawing page and license before use. Verify the depicted configuration (for example, skids versus floats).

## Aircraft dimension reference data

- **Project:** [Wingspan](https://github.com/anldrms/wingspan)
- **Use:** Published aircraft lengths and wingspans used to scale the catalogue's plan-view illustrations.
- **Artwork:** The catalogue's SVG planforms are simplified original approximations; Wingspan's drawing generator and SVG artwork are not included.
- **License evidence:** [`licenses/WINGSPAN-LICENSE`](licenses/WINGSPAN-LICENSE) (MIT).
- **Source file:** https://github.com/anldrms/wingspan
- **Date checked:** 2026-11-29

## Third-party integration
Aircraft Blueprint consumes data from the separate Home Assistant FlightRadar24 integration:
https://github.com/AlexandrErohin/home-assistant-flightradar24

That integration retains its own license and terms. Aircraft Blueprint is not affiliated with FlightRadar24 or the integration author.
