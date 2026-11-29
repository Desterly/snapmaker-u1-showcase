# Attribution, licenses and asset provenance

Snapmaker U1 Showcase is a community adaptation bringing together the work of [Ironoxx/ha-snapmaker-u1-card](https://github.com/Ironoxx/ha-snapmaker-u1-card) and [Reaper2507/snapmaker-u1-homeassistant](https://github.com/Reaper2507/snapmaker-u1-homeassistant). Both source repositories use the MIT License. The root [LICENSE](LICENSE) retains both upstream copyright notices and credits the Showcase additions. The original license texts are preserved unchanged in `LICENSES/`.

## Ironoxx

Source: [Ironoxx/ha-snapmaker-u1-card](https://github.com/Ironoxx/ha-snapmaker-u1-card). Copyright (c) 2026 Ironoxx. Original notice: [LICENSES/Ironoxx-MIT.txt](LICENSES/Ironoxx-MIT.txt).

Ironoxx provides the integration, printer data contracts, registered frontend cards, controls, safety confirmations, camera transport and fallback. Showcase adapts its presentation around those contracts and composes the installed official cards through their public configuration and lifecycle. The current integration and its frontend are loaded as external prerequisites. The pinned source and frontend checksum used for compatibility tests are recorded in `compatibility.json`; test-only copies remain in ignored cache files.

## Reaper2507 & Contributors

Source: [Reaper2507/snapmaker-u1-homeassistant](https://github.com/Reaper2507/snapmaker-u1-homeassistant), revision `724a7c9d4b9763eeb4d4514b5a0303a717044c57`. Copyright (c) 2026 Reaper2507 & Contributors. Original notice: [LICENSES/Reaper2507-MIT.txt](LICENSES/Reaper2507-MIT.txt).

The Showcase design is adapted from Reaper's workspace. Reused code comes from its independently authored visualization portion in `homeassistant/www/u1-fusion-showcase.u1.js`:

- Cutaway SVG geometry from the `legacyDiagram` function.
- Four Studio spool-mask paths, anchor coordinates and the tint-matrix technique.

The bundled Studio vector fallback is original Showcase artwork. The official control implementation continues to come from the separately installed Ironoxx frontend.

### Studio photograph

Studio references Reaper's original `homeassistant/www/studio.png` at the revision above through an immutable external URL. `external-assets.json` records its source URL, SHA-256 and reference policy. The repository carries MIT; the image's asset-specific original provenance remains unverified, so the original `studio.png` is referenced externally and excluded as a standalone asset from source and release packages. An image error switches to the bundled vector fallback. Users may select an existing image on their own HA instance.

Browser tests may serve the original image from ignored `.cache/`. The README documentation screenshot in `docs/workspace-studio.png` shows the current browser-rendered Studio workspace, including Reaper2507’s attributed printer image. Its camera, print preview and telemetry are synthetic. This documentation screenshot is included in source/review packages; the standalone printer image remains an external runtime reference.

## Showcase additions

Copyright (c) 2026 Desterly and Snapmaker U1 Showcase contributors. The independent typed adapter, dashboard strategy, layout, lifecycle composition, camera isolation, diagnostics and original vector fallback are distributed under the root MIT License. The built JS includes the project license and both upstream adaptation credits.

## Other dependencies

Lit and its runtime dependencies use their respective BSD licenses. Full license texts are embedded in the standalone JS and included in the review package. Other dependencies are used for development only.

This is an independent community project. Snapmaker names identify compatible hardware; the project is not an official Snapmaker product.
