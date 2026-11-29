# Architecture

Showcase adapts the work of [Ironoxx](https://github.com/Ironoxx/ha-snapmaker-u1-card) and [Reaper2507](https://github.com/Reaper2507/snapmaker-u1-homeassistant); see [attribution](../../THIRD_PARTY_NOTICES.md). It is a frontend-only product. The official Ironoxx integration owns all printer I/O, controls, safety checks, camera transport and business logic.

- `src/data/ironoxx.ts`: small typed provider adapter; no copied upstream model or private card inheritance.
- `src/config.ts`: validated product configuration; display limits never authorize movement.
- Presentation consumes a normalized model. Unknown, retained, selected and physically mounted states remain distinct.
- Popups compose official cards by public configuration/lifecycle. Closing removes child elements so their disconnect cleanup runs.
- A pure factory powers a native dashboard strategy; no dashboard scraping or automatic saved-dashboard overwrites.
- One self-contained ES-module artifact with stable element names, Lit runtime and original/licensed vector art. No bundled raster assets or mandatory third-party cards; the optional external Studio photo has a vector fallback.
- Tests may load a local or downloaded official bundle from ignored cache; it must never enter Git, the build graph or release files.

See COMPATIBILITY.md for documented HA interfaces versus provider contracts.

Unisolated camera composition uses upstream public options to disable WebRTC and HA streaming, because 2.4.1's disconnect path does not stop those transports. The provider still owns MJPEG/still behavior. This deliberate limitation is preferable to private cleanup calls or vendored fixes; see COMPATIBILITY.md. No companion backend is needed for the core product.

The build's esbuild input allowlist permits only Showcase source, its compatibility/external-image metadata JSON and four Lit runtime package paths. Release ZIP entries are an exact allowlist, each checksummed; actual official test fixtures are checksum-verified but ignored by Git and absent from this build graph. Signature/network checks provide additional regression guards. These mechanical checks support the source/provenance audit; they are not a formal proof against intentionally disguised code copying.

## Alpha.2 presentation

`src/cards/layout-card.ts` is a full-width presentation shell mounted in a documented HA panel view. Its own CSS grid aligns tools, camera and job summary and places filament/motion controls below. It passes public configuration and HA/Material theme tokens to official cards; it does not query or style upstream shadow DOM. A read-only normalized job model adds progress, layers, file, thumbnail, elapsed/remaining and finish time. Duration units are explicit; unavailable job fields stay unknown. Operations remain in official cards/popups.

`dashboard_style: standard` uses native sections; snapshot export always uses this representation for individual HA card editing. Managed shell and exported layout are intentionally different presentations. New defaults are compact, dark and orange; light/theme/comfortable remain supported.

Studio can display an external Reaper image with an attributed vector tint/label overlay. Raster bytes are absent from the build/release. `external-assets.json` is a small allowlisted metadata input; `prepare-preview.mjs` verifies a test-only cache. A failed image switches to the bundled vector and never affects telemetry. No additional printer polling was introduced.

## Alpha.3 native camera isolation

A configured `camera.mode: webrtc` routes a dedicated stage to `src/camera/native-camera.ts`. `src/camera/frame.ts` hosts the installed official provider in a separate browser document with a public HA object bridge, theme tokens, original minimal icon renderer and external module bootstrap. The browser owns peer cleanup when the document is removed. This avoids private cleanup calls and upstream patches; signaling, playback, controls and fallback remain Ironoxx's implementation. Full/mixed-section cards stay unisolated with WebRTC disabled. The default remains MJPEG.

The frame runs trusted installed same-origin scripts. Its sandbox flags restrict presentation capabilities; they are not a security barrier against malicious same-origin code. The objective is browser resource ownership. Status/size messages are instance-scoped, while real HA state/functions are passed directly rather than serialized. The existing HA connection is reused.

The outer component is created through HA card helpers as before. Inside the isolated document, standard custom-element construction plus the public `setConfig`/`hass` lifecycle creates the registered stage. Parent-document helpers would construct a parent-realm card and defeat browser-owned peer isolation, so they are not reused inside the frame. No provider classes are subclassed.

## Alpha.4 workspace Safety

The managed shell renders Safety alongside Filament management and stacks Motion & tools underneath it. Its camera passes the public `emergency_stop: hide` option through both normal and isolated-camera composition. A separate official section card uses `show: []`, `layout: scroll`, and `emergency_stop: show`. Ironoxx's non-bare layout renders the provider header, alerts and emergency footer without control sections or a camera. This preserves its original warning, confirmation, device resolution and offline behavior without copying actions or accessing provider internals. Safety remains present in minimal/custom-panel layouts. Native sections and standalone/full-card views retain their original layout.
