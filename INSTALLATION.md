# Installation and dashboard ownership

## Prerequisites and supported path

Configure the official [Ironoxx integration](https://github.com/Ironoxx/ha-snapmaker-u1-card) first, including its frontend resource. The development target is Ironoxx 2.4.1 and HA 2026.11+. Use a browser supporting ES2022, native dialog, container queries and custom elements. The maintainer has reviewed the layout in Home Assistant; HACS installation and hardware behavior still require live validation. See the [compatibility checklist](docs/development/COMPATIBILITY.md).

## Install through HACS

1. In HACS, select the top-right menu → **Custom repositories**.
2. Add `https://github.com/Desterly/snapmaker-u1-showcase`, category **Dashboard**.
3. Open **Snapmaker U1 Showcase** and download it. The default branch is available; alpha releases may require enabling beta versions in HACS.
4. Reload the frontend so its resource registers, then open Settings → Dashboards → Add dashboard → Community dashboards → Snapmaker U1 Showcase. Select printer, visualization, layout, panels and popup sections in the visual editor.

The resource URL is `/hacsfiles/snapmaker-u1-showcase/snapmaker-u1-showcase.js`. HACS normally manages it in storage mode. Check dashboard Resources if the strategy does not appear; add it as a JavaScript module only if absent. YAML-managed resources are described below. Keep the separately registered Ironoxx resource.

### Migrate from the manual resource

Save your existing strategy options. After HACS has installed its resource, remove the old `/local/snapmaker-u1-showcase/snapmaker-u1-showcase.js?...` entry from dashboard Resources, so only the HACS Showcase module remains. Fully reload the browser. Existing dashboard strategy options and element names are unchanged. The old file can be kept as a rollback copy; its resource entry should remain disabled while HACS owns the installation.

Custom-repository installation is available before default-marketplace inclusion. Marketplace listing requires passing HACS validation, a GitHub release and HACS maintainers' review; see [publishing](docs/PUBLISHING.md).

HACS owns the Showcase resource in normal storage mode. Ironoxx owns its own resource and auxiliary language/renderer assets. Keep both products separately updated. MJPEG/still remains the default. Showcase supports native Ironoxx WebRTC in a dedicated camera frame; HA-stream/RTSP remains disabled. See the camera section below. Do not copy the official bundle into Showcase. If the community choice does not appear, reload after the resource is registered, inspect Resources and open the Showcase diagnostics card. UI labels can vary with HA/HACS versions and remain a live-validation item.

## Manual installation

The built frontend is installable as a local custom resource. Build it from the checkout, or use the supplied local review package.

1. Build with `npm ci && npm run check`, or use the supplied unpacked release under `artifacts/release/v0.1.0-alpha.5/`. Check `SHA256SUMS` (for example, `sha256sum -c SHA256SUMS` inside that directory).
2. Copy **only** `snapmaker-u1-showcase.js` into the test instance's `/config/www/snapmaker-u1-showcase/`. No image files need to be copied for the default presentation. Studio references the pinned Reaper image over HTTPS; you can use your existing local image as described below. Keep accompanying license notices with your copy.
3. In the test instance's dashboard Resources UI, add `/local/snapmaker-u1-showcase/snapmaker-u1-showcase.js?v=0.1.0-alpha.5` as **JavaScript module**. Keep the official Ironoxx integration resource registered as well. A resource reload/full browser reload loads the new constructors.
4. Create a new Community dashboard as above. Review diagnostics and the live checklist before any physical-printer control. No part of this installation is performed by this repository's scripts.

The ZIP is a review/install archive; it is not the newer HA 2026.12-only frontend ZIP installation format. GitHub releases should attach the standalone JS file with its exact name. This project uses standard `dist/` plugin discovery and `hacs.json`, without requiring that newer format.


## Upgrade to alpha.5

Replace the Showcase JS resource with `dist/snapmaker-u1-showcase.js` from this checkout or release and change the local resource URL to `/local/snapmaker-u1-showcase/snapmaker-u1-showcase.js?v=0.1.0-alpha.5`. Fully reload the browser to replace registered constructors. No HA backend restart is needed for this frontend update. Existing strategy options are retained. The managed workspace places the emergency stop into **Safety**, to the right of Filament management at desktop width; no strategy YAML change is required. Motion & tools remains beneath Safety. On smaller screens the panels stack. Home Assistant has two YAML editors with different formats:

- **Edit dashboard → Edit in YAML** (the strategy-settings dialog): paste only the strategy options, beginning with `type:`. Use the first example below.
- **Full-dashboard raw configuration or dashboard YAML file**: use the outer `title:` and `strategy:` wrapper in the second example. Keep it at the dashboard root, outside `views:`.

In the **Edit dashboard** dialog shown when editing a managed Showcase dashboard, replace its YAML with:

```yaml
type: custom:snapmaker-u1-showcase
dashboard_style: showcase
visualization: studio
layout: full
appearance: dark
density: compact
```

Do not include `title:` or a `strategy:` wrapper in that dialog. HA already wraps these options in `strategy` when saving. Pasting a full dashboard there makes its top-level `type` undefined and produces the `startsWith` configuration error. This is an editor-format issue; changing the JavaScript resource is unnecessary.

For the **full-dashboard raw editor or a dashboard YAML file**, use:

```yaml
title: Snapmaker U1 Showcase
strategy:
  type: custom:snapmaker-u1-showcase
  dashboard_style: showcase
  visualization: studio
  layout: full
  appearance: dark
  density: compact
```

This gives the dark, three-column workspace with a header, compact tools/photo card, camera, read-only job summary, filament management and motion controls. Tablets use two columns; phones stack cards. Official sections keep their own internal layout and safety messages. `dashboard_style: standard` retains native sections, with the oversized two-column hero span corrected. `density: comfortable` restores larger Tools & material details. The visual editor includes these settings.

### Reaper's Studio image

The default photo is referenced directly from Reaper2507’s pinned repository revision, recorded with its checksum in `external-assets.json`. It is an image resource only; no old frontend JS is loaded. This avoids redistributing raster bytes whose asset-specific origin remains unverified. It requires browser access to `raw.githubusercontent.com`. On an image error, the built-in vector appears automatically; local telemetry and controls continue.

If the original image is already installed from Reaper, add `printer_image` alongside the other options in the strategy-settings dialog, or under `strategy` in a full-dashboard configuration:

```yaml
  printer_image: /local/media/snapmaker-u1/showcase/studio.png
```

That is the path used by the original Reaper source; confirm it exists on your instance. For another image, use a `/local/...` or HTTP(S) URL in the visual editor. Spool masks/anchor positions are calibrated for Reaper’s 1536×1024 Studio image, so arbitrary images may need different overlays. Set `printer_image: ""` for the bundled vector without an external image dependency. Cutaway always uses the vector. Neither the image nor the copied Reaper frontend is shipped in the JS/ZIP.

## Ironoxx native WebRTC camera (alpha.3+)

Replace the JS with the alpha.4 resource and fully reload the browser. In the Showcase visual editor choose **Camera transport → Ironoxx native WebRTC (MJPEG fallback)**. For the managed **Edit dashboard → Edit in YAML** dialog, add these options alongside `type`, `layout`, etc.:

```yaml
camera:
  mode: webrtc
```

In a full-dashboard YAML file, put the same `camera` block inside `strategy`. Do not add a second `strategy:` wrapper in the managed settings dialog.

This uses Ironoxx's native WebRTC for the same printer camera already configured through the integration. No new IP, entity ID, stream URL, WebRTC Camera card or go2rtc configuration is required. The integration must advertise native WebRTC and the browser must be able to reach the printer. Where it cannot connect (including Nabu Casa remote access), the official card falls back to MJPEG/still. This mode does not enable HA-stream/RTSP.

The dedicated camera runs the installed official frontend in its own browsing context; navigating away, changing printer/mode or entering edit preview removes that context. The browser owns and closes its peers. No private provider methods, DOM selectors, copied provider code or new printer polling are used. Official camera actions and confirmations remain intact. In the managed Showcase workspace, the emergency warning and stop are in the separate **Safety** panel beside Filament management; the camera’s duplicate is hidden through public provider configuration. Standalone/native-section cards retain their existing stop placement. The rest of the dashboard remains in the normal HA document. Full official cards and mixed-section popups retain MJPEG; dedicated single `stage` sections support the native mode.

Use `camera: {mode: mjpeg}` to keep the default or `camera: {mode: still}` for still refreshes. The heading **WebRTC preferred** describes configuration; fallback remains owned by Ironoxx. If loading fails, check `/snapmaker_u1_card/card/snapmaker-u1-card.js` on the installed integration, browser frame/script policy and the retry error. All executable scripts are external resources; no inline-JavaScript policy exception is needed. Instance-scoped messages handle size/status; the HA object is passed through a same-origin bridge, not serialized into HTML.

See [development evidence](docs/development/IMPLEMENTATION_STATUS.md) for Chromium/Firefox results and remaining real-printer checks. No physical printer was contacted in development.

## YAML-managed resources

If Lovelace resources are managed in YAML, HA/HACS cannot take over resource registration. Add a module resource in the existing `lovelace.resources` configuration using the HACS-managed URL `/hacsfiles/snapmaker-u1-showcase/snapmaker-u1-showcase.js` (after future HACS installation), or the local test URL above. Do not duplicate the resource in storage and YAML. Preserve your existing configuration; reload resources/restart only as required by your HA resource mode. Strategy creation still uses the native UI where supported; YAML-managed dashboards themselves may require configuring a strategy explicitly:

```yaml
strategy:
  type: custom:snapmaker-u1-showcase
  device: YOUR_HA_DEVICE_REGISTRY_ID
  visualization: studio
  layout: full
```

This is an advanced exception, not the normal installation workflow. No entity ID or printer IP is needed.

## Managed settings and optional customization

The Showcase workspace owns its responsive layout and appearance inside a documented native panel view. A managed dashboard regenerates its card configuration when loaded and when the relevant registries change. Edit its strategy settings to choose layout, panels, style, theme, limits or popup sections. Live state updates go directly to the cards; they do not regenerate the whole dashboard. Empty panel selection restores layout defaults. Axis limits affect visualization only, never printer travel limits.

To own and edit individual cards, open Showcase's strategy settings and choose **Download editable dashboard**. This downloads plain dashboard JSON with no strategy. Create a **separate empty, user-controlled dashboard** and replace that new dashboard's Raw configuration with the downloaded JSON (JSON is valid YAML); save and edit its cards normally. The export uses native sections with individual cards so HA can edit them; it does not preserve the managed full-width shell exactly. This optional conversion uses the raw editor once. It does not affect the original managed dashboard or any existing dashboard. The exported configuration still depends on the Showcase resource and official Ironoxx cards. It stops receiving generated layout changes; ordinary live state/provider updates continue. Confirm native “Take control” behavior in the host version before relying on it; snapshot export is the explicit supported conversion fallback.

## Upgrades, rollback and removal

Update Ironoxx and Showcase independently after checking [compatibility](docs/development/COMPATIBILITY.md) and the compatibility manifest. Back up your strategy options and any user-owned snapshot first. HACS owns its resource/cache query; do not manually replace its JS. Reload the entire browser after an update because registered element constructors persist until reload. For a local alpha resource, replace the JS, change its `?v=` value and reload. Stable element identifiers do not include a version.

Rollback with HACS's downloaded-version controls where available, or restore the previous local JS and its matching cache query. Restore exported dashboard options if a configuration schema changed. This alpha has schema 1 and does not migrate Reaper's old card aliases.

For removal, first export/delete or edit dashboards that reference Showcase, including user-owned exports; then remove Showcase through HACS or remove its local resource entry and JS directory. Reload the frontend. Keep the official integration if you still use it. No backend services, automations, files, helpers or scheduled tasks are created by Showcase. Only workflow definitions exist in the Git repository; nothing schedules itself in HA.

## Existing Reaper dashboards

Leave existing dashboards untouched during review. New Showcase uses new stable card names and a separate dashboard. The old `u1-fusion-showcase-*` types continue to use their old copied frontend; updating Ironoxx or installing Showcase does not upgrade those old types. Inspect resources and retire Reaper dashboards/resources only through a separately reviewed migration. Do not install old bundles as the official provider. Tools/material and popup fixes are implemented and locally tested here; confirming the symptoms on your installed system still requires the live checklist.
