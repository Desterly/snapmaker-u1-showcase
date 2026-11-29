# Compatibility and evidence

Adapter contract version: 1.2.0 (`compatibility.json`). Product version is independent.

The implementation targets official Ironoxx **2.4.1** and HA **2026.11+**. These are not broad claims that untested versions work. Exact local browser/provider test results are recorded in IMPLEMENTATION_STATUS.md. No real HA or physical printer is involved in local tests.

## Documented interfaces

- [HA custom cards and helpers](https://contributors.home-assistant.io/frontend/custom-ui/card/): setConfig, hass, sizing, preview, loadCardHelpers/createCardElement.
- [Editors and picker](https://contributors.home-assistant.io/frontend/custom-ui/card-editor/): custom editor and config-changed events.
- [Dashboard strategies](https://contributors.home-assistant.io/frontend/custom-ui/strategy/): generate, strategy registration, visual editor.
- [Plugin distribution](https://contributors.home-assistant.io/marketplace/guides/dashboard/): built JS resources, storage-mode resource ownership; YAML resources need manual registration.
- [HACS plugin requirements](https://hacs.xyz/docs/publish/plugin/).

Provider-specific, runtime-validated contracts: registry translation keys; machine/filament/statistics attributes; official card types and device/show options. The managed Safety panel additionally uses the public `layout: scroll`, empty `show`, and `emergency_stop: show/hide` options; actual-provider tests cover relocation and dismissing its original confirmation. They are exposed provider surfaces, not an independently stable SDK. HA registry WebSocket reads are isolated and may be permission/version sensitive.

Do not call private Ironoxx methods, import its source modules, inspect its shadow DOM, or read private global version flags. An unknown provider version gets an explicit warning. Official controls remain the only control path.

The latest release was checked at [Ironoxx 2.4.1](https://github.com/Ironoxx/ha-snapmaker-u1-card/releases/tag/v2.4.1). Upstream HACS metadata declares HA 2025.3 minimum; that does not establish Showcase's newer strategy/editor UI minimum.

## Camera transport restriction for unisolated cards

Source inspection found that Ironoxx 2.4.1's `frontend/src/card/card.js` disconnect path clears `_camTimer`, `_dispTimer`, its language listener and MJPEG image, but does not call its WebRTC/HA-stream stop paths. We cannot guarantee peer cleanup merely by detaching the card. Unisolated Showcase cards therefore pass the public options `camera_webrtc: off` and `camera_ha_stream: off` to cards in the main HA document, including the full-card view. Alpha.3 can instead render a dedicated stage in a separate browsing context with native WebRTC enabled. MJPEG/still viewing remains available through the provider. Native WebRTC is available through the isolated camera path; RTSP-via-HA remains deferred. Some remote/RTSP-only setups may consequently lack a working camera view in Showcase alpha.

This is a deliberate compatibility deviation to satisfy lifecycle ownership without private methods, provider copying or modifying upstream. A standalone official dashboard outside Showcase retains upstream's own transport behavior. A test inspects public config on the actual card, verifies its transport predicates and exercises its real MJPEG-image cleanup using a simulated held image. It does not open a real camera or certify live stream shutdown.

## Automated maintenance

`ci.yml` checks the pinned official bundle's exact SHA-256. `compatibility.yml` defines a weekly/manual read-only candidate run: detect latest stable Ironoxx, HA Core and HA frontend; fingerprint the strategy/types/editor/helper boundary; inspect source contract markers; test the actual latest provider with existing synthetic contracts; and fail with an actionable job summary/artifact if versions or source contracts need review. Rewritten same-version provider artifacts fail checksum review. No release, automatic manifest update or external message is created. The workflows run after pushing to GitHub; no GitHub-run result is claimed by local validation.

`maintenance-baseline.json` records **observed** HA Core 2026.11.3 and frontend 20261028.8, not tested live versions. A no-drift report means only that the observed baseline has not changed. Browser tests cannot establish new backend schema semantics. Contract marker checks are early warnings; fixture review and live validation are still required before expanding compatibility.

## Required live validation before production

Use a separate test HA installation and dashboard; deployment and physical commands require separate authorization.

1. Install the official integration 2.4.1 and validate its own dashboard first. Install the alpha resource using INSTALLATION.md; confirm no duplicate resource and no browser errors.
2. Confirm the native Community dashboard choice and required visual editor on HA 2026.11+, create all three layouts, then reopen strategy settings. Confirm normal HACS/storage-mode resource ownership after a separately authorized remote exists.
3. Test registry access as an administrator and as an ordinary user. Verify discovery with renamed entities, disabled entities and two printers; selection must stay scoped through every official panel/popup.
4. Compare tools/material, physical mount versus selected tool, axis values, temperatures, hours and completed/total counts with actual provider state. Disconnect/reconnect telemetry and verify unknown/offline behavior, including retained material labels.
5. Open/close/reopen controls and filament popups from differently named dashboards/views, use Escape/backdrop, switch devices, navigate away and edit previews. Inspect camera network connections and timers while closing/navigating. Test supported MJPEG/still viewing locally and remotely; Native WebRTC requires the isolated camera mode; HA streaming remains disabled.
6. Check native sections layout at mobile/tablet/desktop widths, light/dark themes, accessible focus and a companion-app webview. Only standalone Chromium layout was exercised locally.
7. Export editable configuration, import into a new user-owned dashboard, edit individual cards and confirm the managed dashboard is unchanged. Validate upgrade, cache reload, rollback and complete removal on the test instance.
8. With separate authorization, verify representative official control confirmations and safety behavior on hardware. Local tests intentionally issue no physical commands. No hardware-control claim is made by this alpha.

## Alpha.2 visual validation

On 28 November the user reported alpha.1 loaded and functioned in HA after moving its strategy to dashboard-root configuration. The supplied screenshot established the large native-section gap and appearance mismatch. HA/integration/firmware versions and hardware-control behavior were not independently observed. Alpha.2 is tested locally against the same actual 2.4.1 frontend with synthetic HA state/helpers, not a newly certified live deployment.

The documented HA [panel view](https://www.home-assistant.io/dashboards/panel/) hosts the full-width workspace; it requires exactly one card. Native sections remain available and are used by editable exports. Job data adds provider-specific machine fields `filename`, `progress` (percent), `current_layer`, `total_layer`, and `print_duration` with its explicit attribute unit; optional registry roles `remaining`, `finish`, `thumbnail`, and matching files' `thumb` supply the other read-only fields. Unknown units/data never produce estimated values. Review the layout on the user's installed HA version after the resource update. Existing camera transport limitations still apply.

## Alpha.3 camera boundary

`camera.mode: webrtc` applies to dedicated single-stage cards in the managed workspace and native-section exports. The real installed provider module is evaluated in a fresh browser realm, receiving the same HA object through an instance-scoped same-origin bridge. Only public card configuration/lifecycle and host size are used. Document destruction closes browser-owned peers even when upstream's disconnect omits them. State updates retain the frame; preview, device/mode changes and disconnect remove it.

The frame host supplies an original minimal `ha-icon` visual adapter and theme tokens so the official stage keeps its camera, actions, warnings and confirmation dialogs without private HA component imports. It contains no printer or signaling implementation. Native HA-stream widgets, full cards and other/mixed provider sections stay out of that realm. These are explicit presentation/compatibility boundaries, not a new upstream SDK guarantee.

The resource path is versioned in the compatibility manifest. A separate entry in the same self-contained Showcase module bootstraps the frame using an external script; no provider bytes enter the build graph. Incoming messages are checked against frame window, origin and instance ID. HA state/bound methods are passed directly and never serialized into HTML or messages; authentication data is not written to storage or logs.

Tests use actual provider code, real browser peers and local synthetic SDP/media. Local loopback playback does not certify printer firmware, LAN/VPN/Nabu Casa routes or the user's reverse proxy. Live validation must confirm those paths and stream release on navigation. HA-stream/RTSP remains disabled, and the prior restrictions still apply to unisolated full/mixed cards.
