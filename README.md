# Snapmaker U1 Showcase

An independent Home Assistant frontend with a compact, dark workspace for your Snapmaker U1. A full-width layout keeps Tools & material, Printer camera and Print job in three aligned desktop columns, with filament controls and a Safety panel underneath. Motion & tools sits below Safety. Studio uses Reaper2507’s original external printer image with live overlays; Cutaway and the offline image fallback use vectors. Both show tools, material, physical mount, positions and usage. Tap the printer to open the current official Ironoxx controls. A native dashboard strategy creates Full, Minimal or Maintenance dashboards with a visual editor.

**Development release: v0.1.0-alpha.4.** Locally tested in Chromium against the actual Ironoxx 2.4.1 frontend, using synthetic HA state and helpers. The user confirmed alpha.1 loads and functions in Home Assistant; this alpha.4 still needs live layout validation. Controlled HA/HACS and camera-stream checks remain pending. MJPEG remains the default; alpha.4 retains opt-in native Ironoxx WebRTC in an isolated camera frame with browser-owned cleanup. HA-stream/RTSP playback remains disabled. This repository has no remote and this alpha has not been published to HACS.

![Compact Showcase workspace using the bundled vector fallback and synthetic telemetry](docs/preview.png)

The packaged screenshot uses the built-in vector fallback. By default, Studio loads Reaper2507’s photographic image separately from its pinned source; the raster is not embedded in Showcase. You can point it at your existing Home Assistant image instead.

## Install

The intended published workflow is HACS Dashboard plugin → reload frontend → Settings / Dashboards / Add dashboard / Community dashboards / Snapmaker U1 Showcase → choose printer and layout. Reload an existing HA dashboard once to register its resources before opening the create dialog. No YAML, custom image files, entity IDs, printer IP or third-party cards are required in a supported storage-mode installation.

Install/configure the official [Ironoxx integration](https://github.com/Ironoxx/ha-snapmaker-u1-card) separately. HACS does not install that prerequisite for Showcase. This alpha targets HA 2026.11+; that is an interface target, not a completed live certification.

[Installation, local alpha, upgrade, rollback, removal and customization](INSTALLATION.md) · [Compatibility and live checks](COMPATIBILITY.md) · [Feature ledger](FEATURE_PARITY.md) · [Implementation evidence](IMPLEMENTATION_STATUS.md).

## Develop

Use Node 24.21.0 / npm 11.19.0 (lockfile), Python 3 for deterministic ZIP packaging. No Python is needed at runtime. Chromium is a development dependency only.

```sh
npm ci
npm run check
node scripts/prepare-provider.mjs --local /path/to/ha-snapmaker-u1-card
node scripts/prepare-preview.mjs
npx playwright install chromium firefox
npm run test:browser
npm run release:local
```

`prepare-provider` verifies the pinned upstream bundle checksum and copies it into ignored `.cache/` for tests only. Set `PLAYWRIGHT_BROWSERS_PATH` if you use a custom browser cache. `node scripts/dev-server.mjs` serves the synthetic preview at http://127.0.0.1:4173 after a build. Add `?provider=first&workspace=1` to preview the full workspace with the real official card build. It has no printer connection; command calls in the demo throw.

`dist/snapmaker-u1-showcase.js` is the self-contained HACS resource. `artifacts/release/` contains the local ZIP, unpacked release, licenses and checksums. `npm run check` checks types, unit tests, build provenance, packaging and byte reproducibility; browser tests are separate.

## Design and licensing

Showcase renders its own UI and composes registered official cards. It never bundles the Ironoxx frontend/backend, polls the printer, scrapes dashboards, subclasses private provider classes or implements G-code controls. All operations stay in the official integration. [Architecture](ARCHITECTURE.md).

MIT; original Cutaway geometry retains Reaper2507's MIT notice. Studio references Reaper’s original image as an external resource and includes an original vector fallback. Unresolved Reaper PNG provenance means those images are excluded. Distributed Lit license texts accompany the release. [Attribution and provenance](THIRD_PARTY_NOTICES.md).

[Strategy-settings YAML for Edit dashboard](examples/strategy-options.yaml) · [Full-dashboard YAML](examples/dashboard.yaml). Use `dashboard_style: standard` for native sections instead of the full-width workspace. Editable snapshot export always produces separate native cards.

For Ironoxx native WebRTC, choose **Camera transport → Ironoxx native WebRTC** in the visual editor, or set `camera: {mode: webrtc}` in strategy options. Install the alpha.4 JS and reload first. The existing printer supplies the camera and signaling; no IP or stream URL is required.

The managed workspace places the official emergency stop in **Safety**, beside Filament management on desktop and stacked on mobile. Camera controls stay in the camera card. The Safety panel keeps Ironoxx’s warning, printer status and confirmation; it remains present in reduced-panel layouts.
