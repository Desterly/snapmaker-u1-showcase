# Implementation status — 0.1.0-alpha.1

## Phase 0: architectural foundation

- Official latest-release page resolves to 2.4.1 on 25 November 2026.
- Read-only source target: 9c3d923d869f5703ed2d8f2b0253ddb86ddc1fbe (release); local 94ee75e differs by documentation only. Frontend SHA-256: db79156cd035757188163269bd53717ffa55845e78f436eb5cafec3799a6a034.
- Discovery: platform + device_id + translation_key; HA reduced registry fallback uses a bounded HA registry read, not printer polling.
- Payloads: machine values/attrs/entry_id; filament slots/head_states/live; numeric statistics with explicit units; files version/entry_id.
- Composition: registered official full and section cards, device/show config, standard HA card helpers and lifecycle.
- Custom strategies/editors/resource packaging: current documented HA interfaces. Minimum HA 2026.11 is a documented target, **not live-certified**.
- No fundamental source-level blocker. Real HA UI/resource-manager validation is unavailable locally and remains a release review gate.
- Raster asset provenance is unresolved. Original PNGs will not be distributed. MIT-licensed Reaper vector code can be adapted with its notice; Studio uses original vector artwork.

## Phase 1: foundation

Completed foundation checkpoint: TypeScript strict checking, eight unit tests and the minimal installable diagnostic build passed. Dependencies pinned with lockfile; generated development bundle 26,347 bytes. Tests use synthetic, source-shaped HA snapshots. No real HA instance has been validated. Later milestones add browser/actual-provider evidence.

## Phase 2: native visualizations and editor

Completed: original vector Studio and attributed Reaper MIT Cutaway, physical-tool state, spool colors, axes/limits, speed/flow, material/temperatures, status and honest odometer counters. Native editor supports printer, appearance, limits and popup sections. Raster assets excluded.

Checkpoint: strict TypeScript, 10 unit tests, build, and six Chromium browser tests passed. Browser tests exercise synthetic HA state updates, offline behavior, odometer re-enable, editor events, light/dark styling and 360/768/1440px widths. Screenshots under artifacts/screenshots. This is real browser evidence with synthetic data, not a live HA test. Bundle: 55,739 bytes.
