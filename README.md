# Snapmaker U1 Showcase

An independent Home Assistant frontend for a live view of your Snapmaker U1. Studio and Cutaway show tools, material, physical mount, positions and usage. Tap the printer to open the current official Ironoxx controls. A native dashboard strategy creates Full, Minimal or Maintenance dashboards with a visual editor.

**Development release: v0.1.0-alpha.1.** Locally tested in Chromium against the actual Ironoxx 2.4.1 frontend, using synthetic HA state and helpers. Real Home Assistant installation and camera streaming need validation. Composed cards use MJPEG/still; WebRTC/HA streaming is disabled pending upstream cleanup fixes. This repository has no remote and this alpha has not been published to HACS.

![Studio and Cutaway development preview](docs/preview.png)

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
npx playwright install chromium
npm run test:browser
npm run release:local
```

`prepare-provider` verifies the pinned upstream bundle checksum and copies it into ignored `.cache/` for tests only. Set `PLAYWRIGHT_BROWSERS_PATH` if you use a custom browser cache. `node scripts/dev-server.mjs` serves the synthetic preview at http://127.0.0.1:4173 after a build. It has no printer connection; command calls in the demo throw.

`dist/snapmaker-u1-showcase.js` is the self-contained HACS resource. `artifacts/release/` contains the local ZIP, unpacked release, licenses and checksums. `npm run check` checks types, unit tests, build provenance, packaging and byte reproducibility; browser tests are separate.

## Design and licensing

Showcase renders its own UI and composes registered official cards. It never bundles the Ironoxx frontend/backend, polls the printer, scrapes dashboards, subclasses private provider classes or implements G-code controls. All operations stay in the official integration. [Architecture](ARCHITECTURE.md).

MIT; original Cutaway geometry retains Reaper2507's MIT notice. Studio is original vector artwork. Unresolved Reaper PNG provenance means those images are excluded. Distributed Lit license texts accompany the release. [Attribution and provenance](THIRD_PARTY_NOTICES.md).
