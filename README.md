# Snapmaker U1 Showcase

A Home Assistant dashboard for the Snapmaker U1, built around the official [Ironoxx integration](https://github.com/Ironoxx/ha-snapmaker-u1-card).

Tools and material, the printer camera, and print progress share a compact workspace. Filament management sits beside a dedicated Safety panel, with Motion & tools below it. Studio uses Reaper2507’s external printer image with live overlays; Cutaway and the image fallback use vector artwork.

![Showcase workspace with vector artwork and synthetic telemetry](docs/preview.png)

- Live tool, material, temperature, position and usage information.
- MJPEG/still viewing or opt-in Ironoxx native WebRTC with official fallback.
- Full, Minimal and Maintenance layouts, a visual editor, and editable dashboard export.
- Dark, light and Home Assistant theme support, with desktop/tablet/mobile layouts.
- Current official controls and confirmations, composed from Ironoxx cards.

**Current version: 0.1.0-alpha.4.** Development target: Home Assistant 2026.11+ and Ironoxx 2.4.1. The layout has been reviewed by the maintainer in Home Assistant. Automated tests use the actual Ironoxx frontend with synthetic HA state; HACS installation and physical-printer behavior still require live validation. HA-stream/RTSP playback remains disabled.

## Installation

Configure Ironoxx first, including its frontend resource. Showcase is a separate frontend and does not replace the integration.

For the current manual installation, copy [dist/snapmaker-u1-showcase.js](dist/snapmaker-u1-showcase.js) into `/config/www/snapmaker-u1-showcase/`, then add this dashboard resource as a **JavaScript module**:

```text
/local/snapmaker-u1-showcase/snapmaker-u1-showcase.js?v=0.1.0-alpha.4
```

Fully reload the browser, then create a dashboard using the **Snapmaker U1 Showcase** strategy. For an existing strategy-settings YAML editor, use [examples/strategy-options.yaml](examples/strategy-options.yaml). A complete dashboard YAML file uses [examples/dashboard.yaml](examples/dashboard.yaml).

To prefer Ironoxx native WebRTC, choose it in the visual editor or add this to the strategy settings:

```yaml
camera:
  mode: webrtc
```

No printer IP, camera URL or extra WebRTC card is required. Ironoxx supplies signaling, playback and fallback. The managed workspace keeps the emergency stop and its confirmation in **Safety**.

The repository is being prepared for GitHub. Once the public `main` branch is pushed, it can be tested as a HACS custom **Dashboard** repository using `https://github.com/Desterly/snapmaker-u1-showcase`. It is not currently listed in the default HACS marketplace. See [installation, upgrades and removal](INSTALLATION.md).

## Development

See [CONTRIBUTING.md](CONTRIBUTING.md) for builds, tests and the synthetic preview, and [publishing](docs/PUBLISHING.md) for the first GitHub push, source packages and future HACS submission.

[Architecture](docs/development/ARCHITECTURE.md) · [Compatibility](docs/development/COMPATIBILITY.md) · [Feature ledger](docs/development/FEATURE_PARITY.md) · [Validation history](docs/development/IMPLEMENTATION_STATUS.md).

## License and attribution

MIT. Showcase composes registered official cards; it does not bundle Ironoxx, subclass private provider classes, poll the printer or implement G-code controls.

The attributed Cutaway retains Reaper2507’s MIT notice. Studio references Reaper’s original image externally; the raster is excluded from the source and release packages, with a bundled vector fallback. Lit licenses are embedded in the JS and included in the release package. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
