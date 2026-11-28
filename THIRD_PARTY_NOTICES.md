# Notices and asset provenance

- Cutaway SVG geometry is adapted from Reaper2507/snapmaker-u1-homeassistant, revision 724a7c9d4b9763eeb4d4514b5a0303a717044c57, unique `legacyDiagram` function in homeassistant/www/u1-fusion-showcase.u1.js. Copyright (c) 2026 Reaper2507 & Contributors; MIT notice in LICENSES/Reaper2507-MIT.txt. It lies in the independently authored hero tail after the copied upstream bundle. Only this vector visualization is reused, not the bundled core.
- The bundled Studio vector fallback is original artwork, inspired by the functional arrangement and warm industrial palette. It does not bundle Reaper's studio.png or close-up.png. Their asset-specific provenance is unresolved; neither is in the release.
- Official Ironoxx frontend/backend code is NOT distributed. It is an external prerequisite and may be loaded only in ignored test cache. Its MIT notice is retained as attribution in LICENSES/Ironoxx-MIT.txt, not a claim that its code is bundled.
- Lit and its runtime dependencies are distributed under their respective BSD licenses; the release packager includes the installed license texts. Other dependencies are development-only.

This is an independent community project, not an official Snapmaker or Ironoxx product. Snapmaker names identify compatible hardware.

## Alpha.2 external Studio reference

At the user's request, Studio now displays Reaper2507's original `homeassistant/www/studio.png` through an immutable external URL at revision `724a7c9d4b9763eeb4d4514b5a0303a717044c57`. Source repository: https://github.com/Reaper2507/snapmaker-u1-homeassistant. The repository carries MIT; asset-specific original provenance remains unverified. Consequently this release references the image but does not embed or package the raster. Users can use the image already installed on their own HA instance. `external-assets.json` records the URL, SHA-256 and policy. A network/image failure falls back to the bundled original vector.

The four spool mask paths, anchor coordinates and tint-matrix technique are adapted from Reaper's independently authored Showcase tail in that same revision, retaining its MIT notice. No Ironoxx implementation is copied. Browser tests may serve the original image from ignored `.cache/` only; it is excluded from Git and release archives. The packaged documentation screenshot uses the bundled vector fallback; photographic workspace screenshots are local review artifacts only.
