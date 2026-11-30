don’t install this it’s not remotely ready 





# Aircraft Blueprint for Home Assistant

A Lovelace custom card that turns aircraft reported by the FlightRadar24 Home Assistant integration into an artwork-led aircraft blueprint display. Aircraft data is read locally from your Home Assistant entity; this project does not scrape FlightRadar24, make network requests, or require MQTT.

[![Open your Home Assistant instance and open this repository in the Marketplace](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=mikelauer13&repository=HAAircraftBlueprint&category=plugin)

For Home Assistant versions before 2026.11, the legacy HACS link is also supported:

[Open Aircraft Blueprint in HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=mikelauer13&repository=HAAircraftBlueprint&category=plugin)

> **Design preview:** this is an illustrative mockup using fictional sample telemetry, not a screenshot from a running Home Assistant instance.
>
> ![Aircraft Blueprint design preview](screenshots/blueprint-studio.svg)

## Features

- Blueprint-style aircraft illustration with jet, turboprop, and rotorcraft silhouettes.
- Reads the `flights` attribute from the FlightRadar24 **Current in area** sensor.
- Rotates through aircraft automatically; previous/next controls allow manual selection.
- Shows aircraft type, registration, flight/callsign, altitude, speed, heading, and distance when supplied by the integration.
- Home Assistant visual configuration editor for the source entity and display settings.
- Distinguishes an empty area from a missing/unavailable sensor and flags stale sensor updates.
- Optional fictional demo aircraft for previewing the card without a live FR24 feed. Demo mode is explicitly labeled and never mixed with live data.

## Install the card

### Home Assistant 2026.11 and newer: Marketplace

1. Select the **Add to Home Assistant** badge above. It opens this repository in your Home Assistant Marketplace.
2. If prompted, add the repository as a custom **Dashboard** item (`plugin` is the HACS/catalog category).
3. Open the repository entry and select **Download / Install**.
4. Reload the Home Assistant frontend when prompted.
5. Add a card to a dashboard and search for **Aircraft Blueprint**.

The Marketplace automatically registers the JavaScript resource for standard storage-mode dashboards. If your dashboard uses YAML-managed resources, add the resource URL shown by Marketplace to your Lovelace resources as a JavaScript module.

### Home Assistant 2026.10 and older: HACS

1. Install HACS if it is not already installed.
2. Open **HACS → ⋮ → Custom repositories**.
3. Add `https://github.com/mikelauer13/HAAircraftBlueprint` and choose **Dashboard** / **Plugin**.
4. Download **Aircraft Blueprint** and reload the frontend.
5. Add **Aircraft Blueprint** from the dashboard card picker.

### Manual installation

1. Download `dist/HAAircraftBlueprint.js` from this repository.
2. Copy it to `/config/www/HAAircraftBlueprint.js`.
3. In **Settings → Dashboards → Resources**, add `/local/HAAircraftBlueprint.js` as a **JavaScript Module**.
4. Reload the frontend and add the card using the YAML below.

## Configure FlightRadar24

Aircraft Blueprint consumes the existing community integration: [AlexandrErohin/home-assistant-flightradar24](https://github.com/AlexandrErohin/home-assistant-flightradar24). It does not replace that integration.

1. Install the FlightRadar24 integration using HACS / Marketplace's Integration category, following its upstream instructions.
2. Restart Home Assistant if the installation requires it.
3. Go to **Settings → Devices & services → Add integration**, search for **Flightradar24**, and complete setup.
4. Configure the monitoring latitude, longitude, and radius. Use a modest radius initially.
5. Start with a scan interval of 20–60 seconds. The upstream integration warns that very frequent polling and larger radii can increase rate-limit / bot-mitigation responses.
6. Allow several minutes after startup for the area list to populate.

### Required entity

The card needs the integration's **Current in area** sensor, normally:

```text
sensor.flightradar24_current_in_area
```

Its `attributes.flights` list is the aircraft data source. Entity IDs can differ if renamed; choose the sensor whose attributes contain `flights`.

Other integration entities are optional:

| Entity | Required | Purpose |
|---|---:|---|
| `sensor.flightradar24_current_in_area` | **Yes** | Current aircraft list used by this card. |
| `sensor.flightradar24_entered_area` | No | Recently entered aircraft / event history. |
| `sensor.flightradar24_exited_area` | No | Recently exited aircraft / event history. |
| `sensor.flightradar24_additional_tracked` | No | Flights explicitly followed outside the monitored area. |
| `device_tracker.flightradar24` | No | Optional tracker for an additional-tracked flight; not a tracker for every aircraft in the area. |

### How many aircraft will appear overhead?

There is no universal maximum guaranteed by the integration. The count depends on the configured radius, altitude filters, traffic, FR24 coverage/reporting, and rate limiting. A larger radius can return more aircraft but also increases data retrieval and the chance of throttling. The card's `max_aircraft` setting only limits how many returned aircraft it cycles through; it does not change FR24 collection limits.

“In area” means inside the configured geographic search area, not necessarily directly above your home. If you want a stricter overhead definition, apply a separate distance-and-altitude filter upstream; this card does not claim to calculate a precise vertical-overhead corridor.

## Card configuration

The visual editor exposes the same settings. Minimal YAML:

```yaml
type: custom:ha-aircraft-blueprint
entity: sensor.flightradar24_current_in_area
rotate_seconds: 10
max_aircraft: 30
stale_after_seconds: 300
```

| Option | Default | Description |
|---|---:|---|
| `entity` | `sensor.flightradar24_current_in_area` | Sensor containing the `flights` attribute. |
| `rotate_seconds` | `10` | Automatic aircraft rotation, bounded to 4–120 seconds. |
| `max_aircraft` | `16` | Maximum aircraft included in the rotation, bounded to 1–100. |
| `stale_after_seconds` | `300` | Age after which the card flags a sensor update as potentially stale, bounded to 60–3600 seconds. |
| `mock_data` | `false` | Shows fictional preview aircraft and a visible “DEMO DATA · NOT LIVE” label. |

The card filters aircraft marked as on-ground. Missing optional aircraft fields display as unavailable rather than causing the card to fail.

## Starter dashboard

Import [`dashboards/aircraft-blueprint-starter.yaml`](dashboards/aircraft-blueprint-starter.yaml) as a new YAML dashboard. It contains two views:

- **Blueprint Studio:** demo mode, so you can inspect the card before configuring FR24.
- **Live Airspace:** the blueprint card, the upstream FlightRadar24 map card, and integration sensor entities.

The starter dashboard uses the integration's usual entity IDs. Edit them if yours differ. The FR24 map card is supplied by the upstream integration, not by Aircraft Blueprint.

## Development and checks

Requirements: Node.js 22 or newer.

```bash
npm ci
npm run check
```

`src/HAAircraftBlueprint.js` contains the card, and `src/ord-aircraft-library.js` contains the aircraft planform catalogue. `npm run build` combines both sources into the committed `dist/HAAircraftBlueprint.js` Marketplace artifact. GitHub Actions runs HACS validation, builds the artifact, and runs regression tests on pushes and pull requests. Publishing a GitHub Release attaches the built JavaScript file as a release asset.

## Credits

- **FlightRadar24 data integration:** [AlexandrErohin/home-assistant-flightradar24](https://github.com/AlexandrErohin/home-assistant-flightradar24). Aircraft Blueprint consumes its Home Assistant entities and is not affiliated with FlightRadar24 or the integration author.
- **Aircraft dimensions:** [Wingspan](https://github.com/anldrms/wingspan) supplied published length and wingspan reference values for the aircraft catalogue. The planform illustrations are simplified original SVG approximations. See [`licenses/WINGSPAN-LICENSE`](licenses/WINGSPAN-LICENSE).
- **Presentation inspiration:** **Adam Oberley** and [HABirdDashboard / Bird Card](https://github.com/adamoberley/HABirdDashboard). The artwork-led dashboard presentation and general project-publishing approach informed this independent implementation. This repository does not include Bird Card source code or bird artwork.

## License

MIT. See [LICENSE](LICENSE).
