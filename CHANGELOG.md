# Changelog

## Unreleased

- Fix the white background beneath native WebRTC camera controls on dark Home Assistant pages by painting the frame with the selected card surface. Preserve light and inherited theme colors.
- Verify the fix with the actual Ironoxx provider in Chromium for dark, light and inherited appearances inside a dark page; live Home Assistant validation remains pending.

## 0.1.0-alpha.5 — 28 November 2026

- Add HACS custom-repository installation and migration instructions, with an add-to-HACS link.
- Add the official HACS validation workflow without ignored checks, plus repository metadata tooling.
- Add a manual GitHub release workflow gated by HACS validation and the full build/Chromium/Firefox checks; publish the verified single-JS asset and checksums.
- Version the first HACS-oriented package as alpha.5 while preserving alpha.4 workspace behavior and the upstream attribution.

## Earlier preparation — GitHub and attribution

- Credit Ironoxx and Reaper2507 explicitly in the README, root MIT License and provenance notices; include both upstream credits and the full project license in the standalone JS.
- Organize development documentation under `docs/development/` and add contributor/first-push instructions.
- Add repository metadata, source ZIP/Git-bundle handoff packaging, and default-branch HACS custom-repository support.
- Keep the alpha.4 frontend behavior and existing version tags unchanged; the standalone JS adds license/attribution comments. Refresh review packages for the reorganized documentation; original local artifacts are backed up separately.

## 0.1.0-alpha.4 — 28 November 2026

- Move the managed workspace emergency stop from the camera to a Safety panel beside Filament management, with Motion & tools below it. Panels adapt to tablet/mobile widths.
- Compose the original official header, alerts, warning and confirmation using public card configuration. Preserve device scope and provider offline behavior; retain Safety in reduced layouts.
- Apply camera stop visibility to both MJPEG/still and native WebRTC. Standalone/native-section and full official views keep their existing stop placement. No strategy YAML change is required.

## 0.1.0-alpha.3 — 28 November 2026

- Add `camera.mode` and native editor selection: default MJPEG, still images, or Ironoxx native WebRTC with provider fallback.
- Host dedicated native camera cards in a browser document so navigation, preview and device/mode changes release peers without private provider cleanup methods.
- Keep the installed official frontend, existing HA signaling, actions, safety warnings and cancel confirmation. No separate stream URL, copied provider code, second printer connection or new command sequences.
- Keep HA-stream/RTSP and unisolated full/mixed-card transport limits explicit.
- Package separate strategy-settings and full-dashboard YAML examples with clear editor scopes.


## 0.1.0-alpha.2 — 28 November 2026

- Replace the sparse overview with a full-width, dark/orange workspace: header, aligned tools/camera/job cards and filament/motion controls beneath.
- Reference Reaper's original Studio image externally, with live spool tint, tool/temperature labels and automatic vector fallback. No raster or old frontend bundle is distributed.
- Add read-only job preview/progress/layers/time summary; all operations still use official cards and confirmations.
- Add compact/comfortable density, Showcase/standard presentation and image URL options to the native editor. Forward appearance/accent through public upstream config/theme tokens.
- Preserve native-section editing via snapshot export; correct standard hero column span.
- Version the resource cache as alpha.2 and extend local UI, discovery/model, export and packaging regression coverage.

No deployment or printer commands performed. Existing alpha.1 release/tag remains intact.

## 0.1.0-alpha.1 — 25 November 2026

Initial independent frontend development release:

- Native Studio/Cutaway, live material/tool/axis/speed/flow data and accurate usage counters.
- Registry/device discovery, printer selection, offline/unknown behavior and compatibility diagnostics.
- Configurable official-card popups and full official dashboard access, with resource wait/retry and lifecycle cleanup.
- Native Full/Minimal/Maintenance dashboard strategy/editor, panel choices and editable snapshot export.
- HACS packaging, pinned dependencies, standalone licensed bundle, deterministic ZIP, checksums and no-provider-vendoring audit.
- Unit/Chromium tests including actual Ironoxx 2.4.1 frontend; read-only scheduled compatibility workflow definitions.

Known limitations: no real HA/HACS/hardware validation; no published remote. WebRTC/HA camera streaming disabled pending upstream cleanup fix; MJPEG/still remains. Studio photo assets, cooling blueprint, exact one-hour chart and extra motion presets deferred. No production deployment, dashboard changes, printer commands or publishing performed.
