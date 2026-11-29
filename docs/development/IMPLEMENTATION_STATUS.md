# HACS distribution — 28 November 2026

Prepared version 0.1.0-alpha.5 for HACS custom-repository installation. Added official HACS validation (`category: plugin`, no ignores/comments), reusable CI, a manual release gate using same-run verified artifacts, repository metadata tooling, an add-to-HACS link and manual-to-HACS migration instructions. The release publisher checks artifact/source equality, version, licenses, checksums and immutable tag names; alpha versions remain prereleases.

Source UI/control behavior is unchanged from alpha.4. The independent version and displayed version are updated for the new distribution checkpoint. Original attribution and upstream copyright notices remain embedded and packaged. Default-marketplace acceptance requires successful public HACS validation, a GitHub release, real HACS installation checks and maintainers' review.

---

# Upstream attribution — 28 November 2026

The README now names and links both Ironoxx/ha-snapmaker-u1-card and Reaper2507/snapmaker-u1-homeassistant as the upstream work adapted by Showcase. The root MIT License retains Ironoxx and Reaper2507 & Contributors copyright lines alongside the Showcase additions. Original upstream MIT license files remain unchanged.

The build embeds the full project MIT notice and both repository URLs in the standalone JS, alongside its existing Lit licenses. Distribution and release audits verify notice retention. Runtime source and behavior are unchanged; the JS changes only by the added attribution/license comment. Historical alpha tags remain attached to their existing commits. The GitHub source and review packages are refreshed from this attribution checkpoint.

---

# GitHub preparation — 28 November 2026

The maintainer approved the current layout for the first GitHub push. Application source and the alpha.4 JS checksum remain unchanged. Development documents now live in this directory; root files focus on installation, licensing, contribution and the changelog. The sections below preserve historical development evidence and may describe earlier limitations or pre-publication state.

Current handoff: first-push instructions and future HACS requirements are in `docs/PUBLISHING.md`. The origin repository is `https://github.com/Desterly/snapmaker-u1-showcase`. No source push, release or marketplace submission is performed by local preparation. Existing tags remain attached to their original commits.

Verification for this documentation/packaging checkpoint: types, 31 unit tests, build-input audit, byte-identical repeated frontend/review-ZIP builds, exact 26-file release/checksum validation, relative Markdown links and source-ZIP/Git-bundle round trips. Previous alpha.4 browser evidence (37 Chromium and 16 Firefox cases) still applies to the identical JS; browser suites were not repeated for documentation-only changes. GitHub workflow execution and HACS installation remain separate checks after pushing.

---

# Current release — 0.1.0-alpha.4

28 November 2026: moved the managed workspace emergency stop out of the camera into **Safety**, to the right of Filament management on desktop. Motion & tools sits underneath Safety. Tablet/mobile layouts adapt without horizontal overflow. The Safety panel remains available in minimal/custom-panel layouts.

The camera passes the public `emergency_stop: hide` option in both MJPEG/still and isolated native WebRTC modes. Safety composes the unmodified official section card with `show: []`, `layout: scroll`, and `emergency_stop: show`. Its original header, alerts, warning, mouse/keyboard confirmation, printer selection and offline handling remain provider-owned. Standalone/native-section and full-card views keep their original stop placement. No raw commands, copied provider controls, private methods or shadow selectors were added.

Validation: 31 unit tests passed; all 37 Chromium cases passed; all 16 Firefox workspace/camera cases passed against the checksum-verified actual Ironoxx 2.4.1 bundle. Tests confirm one stop in the managed workspace, none in either camera transport, desktop placement beside filaments, 360/768/1440px sizing, dismissing the original confirmation by Cancel/Escape without a service call, device changes, provider offline/recovery, live updates and existing camera cleanup. Screenshots were inspected. These use synthetic HA state/signaling/media; no physical printer was contacted.

`npm run check` passed types, unit tests, the 32-input build allowlist, repeated byte-identical bundle/ZIP builds and exact 24-file release verification. Bundle: 107,619 bytes; SHA-256 `8cbfca97c85b5a14b8de1b17548e3316bbb63ff3d0350d25748356068550da10`. Updated the packaged vector preview and installation/architecture/compatibility/feature documentation. Alpha.3 remains available for rollback.

Remaining user review: replace the JS resource with alpha.4, change its cache query and fully reload. Existing strategy YAML, including `camera: {mode: webrtc}`, is retained. No production HA deployment, saved-dashboard change or publication was performed. The canonical source is the project checkout; temporary checkouts are validation environments.

---

# Current release — 0.1.0-alpha.3

28 November 2026: added the requested Ironoxx-native WebRTC selection. The implementation was restored after the interrupted temporary checkout was cleared; its development commit was preserved in the canonical repository before final checks.

- `camera.mode` accepts `mjpeg` (backward-compatible default), `webrtc` (native preference with official fallback), or `still`. Available in the visual editor and strategy options; no IP, stream URL, go2rtc or additional integration is required.
- Dedicated single-stage camera cards load the actual installed Ironoxx resource in a separate browser realm. The same HA object/connection is forwarded through an instance-scoped same-origin bridge. Removing the frame closes its browser-owned peers; no private cleanup method, private DOM selector, copied provider code or new printer polling is used.
- The frame uses external module scripts, explicit theme tokens and an original minimal icon renderer. Official camera actions, emergency warning and cancel confirmation remain provider-owned. Full/mixed-section cards retain the unisolated MJPEG limitation; HA-stream/RTSP remains disabled.
- Browser tests cover real receiver creation, real local canvas-video/SDP loopback playback, live state updates, preview/navigation/device/mode cleanup, late signaling, strict script policy, missing-resource retry and dismissing the official cancel confirmation without a command.

Validation: 30 unit tests passed; the full 36-case Chromium suite passed; all nine camera cases passed in Firefox. Chromium exposes the closed peer state after unloading. Firefox invalidates cross-realm DOM wrappers, so its tests verify browsing-context destruction and, for real loopback playback, remote transport disconnection. These are browser tests with synthetic HA/signaling/media, not physical-printer or live-HA certification. No physical printer was contacted.

`npm run check` passed types, unit tests, the 32-input distribution allowlist, byte-identical repeated bundle/ZIP builds and exact 24-file archive/checksum verification. Bundle: 106,439 bytes; SHA-256 `dc346b01d2fa5d158d312b95a16aeb55a5842a360c1e3650b9a0a5e09c601e6c`. CI and compatibility workflow definitions now include the Firefox camera suite. They were not run on GitHub; no remote/publication exists. Final documentation is packaged after this checkpoint without changing the verified JS.

Remaining live review: install the alpha.3 JS resource, update its cache query, fully reload, and select `camera: {mode: webrtc}` in strategy settings. Confirm the integration advertises native WebRTC, the actual firmware/network stream plays and navigation releases it. Native WebRTC cannot connect through every network path; Ironoxx decides fallback. Existing source repositories and user HA/dashboard remain unchanged by this work.

---

## Configuration-editor clarification — 28 November 2026

The user's Edit dashboard screenshot exposed an ambiguity in the instructions: the managed strategy editor expects a top-level `type`, while a full-dashboard raw editor expects the outer `strategy` wrapper. The official HA dialog initializes from `config.strategy` and wraps the result when saving. Its actual `getStrategyTag` resolver reproduced the reported undefined `startsWith` error when given the whole dashboard instead of the strategy; the strategy-only example resolved the registered dashboard tag correctly. INSTALLATION.md and separate YAML examples now distinguish the editors. No application JS or printer behavior changed; the existing alpha.2 binary and previously generated release archive remain intact.

# Current release — 0.1.0-alpha.2

28 November 2026: redesigned following the user's live alpha.1 screenshot and request for Reaper's visual style. User reported alpha.1 functional in HA; alpha.2 itself remains locally verified and is not deployed by this work.

- Full-width documented HA panel view with an owned responsive CSS grid, dark/orange header and three equal desktop columns; two columns on tablets and stacked mobile cards.
- Compact Tools & material, Reaper's pinned external Studio image, attributed spool tint/temperature/tool overlays, and automatic vector fallback. The original raster is neither embedded nor included in the release. Existing local image paths are configurable.
- Read-only job summary with model preview, progress, layers, elapsed/remaining/finish time. Values come from normalized provider contracts with explicit units and unknown states, not inferred estimates. Camera and all operations remain in official cards; their internal layout/safety notices are preserved.
- Filament and motion controls included beneath the overview. Native sections remain available; exported user-owned snapshots contain individual native cards rather than the managed full-width shell.
- Visual editor adds presentation, density and Studio image URL. Appearance/accent are forwarded through public provider options and HA/Material theme tokens. No private provider selectors/methods, copied provider code, new printer polling or raw commands.
- Compatibility adapter 1.1.0 records optional job roles. Independent resource version alpha.2; alpha.1 tag/release remains available for rollback.

Validation: 26 unit tests and 27 Chromium browser tests passed using the actual checksum-verified Ironoxx 2.4.1 bundle, synthetic HA helpers/state/camera/model, and test-only cached Studio raster. The final factory theme-forwarding, tablet spacing and documentation-preview changes were included in the final 27-case browser pass. Screenshots were inspected at desktop/mobile sizes. External image URL returned HTTP 200. The final checkpoint below records type checking, the build-input allowlist, release-file/checksum verification and repeated build/ZIP reproducibility. These checks do not certify live camera transport or hardware actions.

Remaining review: copy the new JS to the user's HA resource, update its cache query to alpha.2, fully reload and review the same dashboard with `appearance: dark` and `dashboard_style: showcase`. This deployment is not performed automatically. See INSTALLATION.md and examples/dashboard.yaml. Optional photo hosting requires browser access to GitHub or a working local image path; vector fallback stays usable without either. Existing WebRTC/HA-stream restriction remains.

---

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

## Phase 3: official card composition

Completed: reusable official-card wrapper, configurable controls/filament modal, preserved device/show configuration, live hass forwarding, registration wait/retry, duplicate-import guards, close/reopen/reconnect cleanup and preview suppression. Only documented HA helpers create the registered official cards.

Checkpoint: strict TypeScript, 10 unit tests, build and 10 Chromium tests passed. Four composition tests load the actual checksum-verified Ironoxx 2.4.1 bundle from ignored test cache in both resource orders, inspect updated telemetry and verify its camera/display timer and language-listener cleanup after disconnect. Full-card access is also tested. HA helpers, registry and state are simulated; there is no live camera stream or live HA session. No commands were sent. Bundle: 63,678 bytes.

## Phase 4: dashboard generation

Completed: native dashboard strategy registration and required visual editor, Full/Minimal/Maintenance, independent panel selection, responsive native sections, appearance/visual/popup options and complete official-card fallback. Strategy generation writes no saved dashboard. Editable JSON snapshot export removes strategy ownership; optional manual conversion is documented separately from normal UI creation. Popup sections now use native add/remove/reorder controls.

Checkpoint: strict TypeScript, 16 unit tests, build and 14 Chromium tests passed. Factory tests cover all layouts, multiple printers, panel overrides and immutable inputs. Browser tests exercise native strategy registration/editor/export, every generated official section, missing-helper recovery and disconnect/reconnect. HA's actual dashboard creation dialog and native sections layout engine still require live validation. Bundle: 68,937 bytes.

## Phase 5: packaging and installation

Completed: standalone JS, HACS metadata, complete runtime licenses embedded in the JS and included in the review ZIP, asset attribution, cache/upgrade/rollback/removal instructions, YAML-resource exception and optional snapshot conversion. No remote repository is configured, so actual HACS custom-repository installation cannot be completed locally; the explicit local-resource development path is documented. No manual copying is required by the intended published HACS/storage-mode workflow.

Checkpoint: strict TypeScript, 16 unit tests, build provenance audit, two byte-identical bundle/ZIP builds, and exact 21-file ZIP/checksum/metadata verification passed. Bundle: 73,142 bytes. The first sandboxed packaging attempt could not spawn Python; the authorized local check passed outside that restriction. This is artifact validation, not HACS/HA installation validation. Later checks include additional regression cases and the compatibility workflow.

## Phase 6: compatibility and maintenance

Completed: 22 unit tests and 21 Chromium tests; test-only download/local-cache loader verifies the actual official release checksum. The browser harness blocks external requests and non-GET/HEAD operations. CI and weekly/manual compatibility workflow definitions use immutable action SHAs and read-only repository permissions. Candidate checks detect stable releases, fingerprint four HA strategy/editor/helper source files, inspect provider contract markers, run actual-provider browser tests and require explicit review on drift. They neither publish nor update the compatibility list.

Checkpoint: TypeScript, all 22 unit tests and all 21 browser tests passed. Added unavailable/changed payloads, invalid statistics, duplicate roles, partial registry metadata, delayed registry/live-state ordering, second-printer scope, preview, cancellation and actual-provider popups at 360/768/1440px. Browser test command now builds first to prevent stale artifact testing. Current bundle: 73,303 bytes. Workflow YAML parsed successfully, permissions/actions checked. Local network probe passed against Ironoxx v2.4.1, HA Core 2026.11.3 and frontend 20261028.8, with no observed fingerprint drift. Pinned network download matched the reference checksum. These HA versions are observed baselines, not live-certified hosts. GitHub workflows themselves have not run.

Camera finding/deviation: source inspection established that upstream disconnect omits WebRTC/HA-stream shutdown. Composed cards therefore use public transport-off options and retain MJPEG/still. A real-provider browser test verifies those options and its actual MJPEG image/timer cleanup using a simulated held image. No live stream was opened. See COMPATIBILITY.md for the exact limitation and live checklist. This intentionally narrows the earlier phase-3 cleanup conclusion; disconnect/timer evidence did not certify all transports.

## Phase 7: optional features evaluated

Core alpha is usable in the synthetic browser environment. Cooling automation, exact one-hour history, extra motion presets and additional artwork are deferred with reasons in FEATURE_PARITY.md; no companion integration is justified. Managed panel/style/popup choices and editable export provide initial customization. These optional features do not block this development release.

Checkpoint: documentation/feature-ledger review, `git diff --check`, local artifact verification and clean-source lockfile installation/build reproduction passed before the local tag. There is no production deployment or public release. All implementation files are in the independent product; the original repositories and analysis reports remain read-only references.

## Review handoff

- Installable resource: `dist/snapmaker-u1-showcase.js`.
- Local review archive and expanded contents: `artifacts/release/` (generated, Git-ignored). Build again with `npm run check`.
- Browser screenshots: `artifacts/screenshots/`; README preview under `docs/`.
- Current evidence: 22 unit + 21 Chromium tests; actual checksum-verified official frontend with synthetic HA state/helpers; exact allowlisted build/release inputs; repeated deterministic bundle/ZIP builds; source-fingerprint probe with no observed drift.
- Remaining: actual HA/HACS installation, native create/settings/sections rendering, permissions, live telemetry/camera resources, app webview, upgrade/rollback/removal and separately authorized hardware-control safety checks. Detailed steps in COMPATIBILITY.md.
- Local alpha only; no Git remote, production dashboard changes, printer commands, installed automations or public publication.

## Final read-only and clean-build audit

A fresh `git archive` export of e13eecf installed all 50 locked packages with `npm ci --ignore-scripts` and passed `npm run check`: strict TypeScript, 22 unit tests, provenance allowlist, reproducibility and ZIP verification. Its bundle and ZIP were byte-identical to the working development build. The final audit update changes documentation only; final packages are regenerated from that documentation. Bundle SHA-256: `7c414f9f345ce9ff95796c00e4fe2c01aa17e90076490b9322bc524983a13ac0` (73,303 bytes).

Reference preservation was verified after implementation: Ironoxx HEAD remains `94ee75ea286a7e5d126365e34885068c7c7e3b19`; Reaper HEAD remains `724a7c9d4b9763eeb4d4514b5a0303a717044c57`. Both working trees and indexes are clean. Migration report SHA-256 remains `52af2af3facef5033c9ccb3fee405ad56a89312ca3c30e78f0384209ebd299db`; architecture evaluation remains `face9ad5a1af4410ed615535f8f6ee131f12dc8fbf5993021e43045e9bf862b3`.

Final project delivery excludes test-only provider caches and dependency directories. `npm ci` restores dependencies; `prepare-provider.mjs` prepares the ignored external fixture when browser tests are needed. Release artifacts and screenshots are retained locally. No remote is configured.

## Alpha.2 final release checkpoint

`npm run check` passed strict TypeScript, 26 unit tests, 30-input build provenance allowlist, two identical bundle/ZIP builds and exact 23-file archive/checksum verification. Final browser suite: 27/27 passed. Workflow YAML and dashboard-root YAML parsed successfully. The pinned external Studio download matched its recorded SHA-256; the extended compatibility probe reported no baseline drift. Bundle: 96,925 bytes, SHA-256 `fbae26e7c9bc15c06321eb73bf7f21354a2301e89c039cfb1d276481a6d15fdf`.

Read-only references remain clean at Reaper `724a7c9d4b9763eeb4d4514b5a0303a717044c57` and Ironoxx `94ee75ea286a7e5d126365e34885068c7c7e3b19`. This release has no remote publication, HA deployment or physical-printer commands. The local alpha.2 archive is regenerated after this documentation checkpoint; no code changes follow it.
