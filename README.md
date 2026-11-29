# Snapmaker U1 Showcase

A Home Assistant dashboard for the Snapmaker U1, adapted from the work in **[Ironoxx/ha-snapmaker-u1-card](https://github.com/Ironoxx/ha-snapmaker-u1-card)** and **[Reaper2507/snapmaker-u1-homeassistant](https://github.com/Reaper2507/snapmaker-u1-homeassistant)**.

Ironoxx provides the integration, printer data, official controls, safety confirmations and camera implementation. Reaper2507 provides the Showcase design foundation, adapted Cutaway geometry and Studio overlay techniques, and the externally referenced printer image. Showcase brings these together in its own dashboard layout and adapter; the current Ironoxx integration remains a separately installed prerequisite.

Tools and material, the printer camera, and print progress share a compact workspace. Filament management sits beside a dedicated Safety panel, with Motion & tools below it. Studio uses Reaper2507’s external printer image with live overlays; Cutaway and the image fallback use vector artwork.

![Current Studio workspace with Reaper2507’s printer image and the separate Safety panel](docs/workspace-studio.png)

*Current Studio layout using Reaper2507’s printer image. Camera, print preview and telemetry are synthetic demo data.*

- Live tool, material, temperature, position and usage information.
- MJPEG/still viewing or opt-in Ironoxx native WebRTC with official fallback.
- Full, Minimal and Maintenance layouts, a visual editor, and editable dashboard export.
- Dark, light and Home Assistant theme support, with desktop/tablet/mobile layouts.
- Current official controls and confirmations, composed from Ironoxx cards.

**Current version: 0.1.0-alpha.5.** Development target: Home Assistant 2026.11+ and Ironoxx 2.4.1. The layout has been reviewed by the maintainer in Home Assistant. Automated tests use the actual Ironoxx frontend with synthetic HA state; HACS installation and physical-printer behavior still require live validation. HA-stream/RTSP playback remains disabled.

## Installation through HACS

[![Add Snapmaker U1 Showcase to HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=Desterly&repository=snapmaker-u1-showcase&category=plugin)

1. Configure the [Ironoxx integration](https://github.com/Ironoxx/ha-snapmaker-u1-card), including its frontend resource.
2. In HACS, open the top-right menu → **Custom repositories**. Add `https://github.com/Desterly/snapmaker-u1-showcase` with type **Dashboard**.
3. Open **Snapmaker U1 Showcase** and download it. Select the default branch initially, or enable beta versions to select an alpha release once published.
4. Fully reload the frontend, then create a dashboard using the **Snapmaker U1 Showcase** strategy.

HACS installs the module at `/hacsfiles/snapmaker-u1-showcase/snapmaker-u1-showcase.js`. If you previously used a `/local/` Showcase resource, remove that old resource entry once the HACS resource is registered, then reload. Keep the official Ironoxx resource. Your existing dashboard options can stay in place.

The repository can be installed as a custom repository; default-marketplace listing is a separate HACS review. See [installation and migration](INSTALLATION.md).

## Manual installation

For installation without HACS, copy [dist/snapmaker-u1-showcase.js](dist/snapmaker-u1-showcase.js) into `/config/www/snapmaker-u1-showcase/`, then add this dashboard resource as a **JavaScript module**:

```text
/local/snapmaker-u1-showcase/snapmaker-u1-showcase.js?v=0.1.0-alpha.5
```

Fully reload the browser, then create a dashboard using the **Snapmaker U1 Showcase** strategy. For an existing strategy-settings YAML editor, use [examples/strategy-options.yaml](examples/strategy-options.yaml). A complete dashboard YAML file uses [examples/dashboard.yaml](examples/dashboard.yaml).

To prefer Ironoxx native WebRTC, choose it in the visual editor or add this to the strategy settings:

```yaml
camera:
  mode: webrtc
```

No printer IP, camera URL or extra WebRTC card is required. Ironoxx supplies signaling, playback and fallback. The managed workspace keeps the emergency stop and its confirmation in **Safety**.

See [installation, upgrades and removal](INSTALLATION.md) for resource ownership and troubleshooting.

## Development

See [CONTRIBUTING.md](CONTRIBUTING.md) for builds, tests and the synthetic preview, and [publishing](docs/PUBLISHING.md) for release publishing, source packages and the HACS submission checklist.

[Architecture](docs/development/ARCHITECTURE.md) · [Compatibility](docs/development/COMPATIBILITY.md) · [Feature ledger](docs/development/FEATURE_PARITY.md) · [Validation history](docs/development/IMPLEMENTATION_STATUS.md).

## License and attribution

Released under the [MIT License](LICENSE), retaining the upstream copyright notices:

- **Ironoxx** — [ha-snapmaker-u1-card](https://github.com/Ironoxx/ha-snapmaker-u1-card); [original MIT notice](LICENSES/Ironoxx-MIT.txt).
- **Reaper2507 & Contributors** — [snapmaker-u1-homeassistant](https://github.com/Reaper2507/snapmaker-u1-homeassistant); [original MIT notice](LICENSES/Reaper2507-MIT.txt).
- **Desterly and Snapmaker U1 Showcase contributors** — the Showcase-specific additions and adaptations.

The standalone JS includes these adaptation credits and the project license. Lit’s license texts are also embedded and included in the review package. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for the reused elements, source revisions and image attribution.
