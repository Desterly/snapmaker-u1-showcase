# Architecture

Showcase is a frontend-only product. The official Ironoxx integration owns all printer I/O, controls, safety checks, camera transport and business logic.

- `src/data/ironoxx.ts`: small typed provider adapter; no copied upstream model or private card inheritance.
- `src/config.ts`: validated product configuration; display limits never authorize movement.
- Presentation consumes a normalized model. Unknown, retained, selected and physically mounted states remain distinct.
- Popups compose official cards by public configuration/lifecycle. Closing removes child elements so their disconnect cleanup runs.
- A pure factory powers a native dashboard strategy; no dashboard scraping or automatic saved-dashboard overwrites.
- One self-contained ES-module artifact with stable element names, Lit runtime and original/licensed vector art. No external raster assets or mandatory third-party cards.
- Tests may load a local or downloaded official bundle from ignored cache; it must never enter Git, the build graph or release files.

See COMPATIBILITY.md for documented HA interfaces versus provider contracts.
