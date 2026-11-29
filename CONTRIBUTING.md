# Development

Use Node 24.21.0 (see `.node-version`), npm 11.19.0 and Python 3. Python is used only for packaging. Install dependencies with the committed lockfile:

```sh
npm ci
npm run check
```

`check` runs TypeScript, unit tests, the distribution audit, reproducibility checks and release-archive validation. `dist/snapmaker-u1-showcase.js` is committed so GitHub/HACS can serve it. Rebuild and commit `dist/` whenever source or product metadata changes.

## Browser tests and preview

```sh
node scripts/prepare-provider.mjs
node scripts/prepare-preview.mjs
npx playwright install --with-deps chromium firefox
npm run test:browser
npm run test:browser -- tests/browser/webrtc.spec.ts tests/browser/workspace.spec.ts --browser=firefox
```

The preparation scripts download checksum-pinned Ironoxx and Studio fixtures into ignored `.cache/`. To use existing local checkouts instead:

```sh
node scripts/prepare-provider.mjs --local /path/to/ha-snapmaker-u1-card
node scripts/prepare-preview.mjs --local /path/to/studio.png
```

After building, run `node scripts/dev-server.mjs` and open `http://127.0.0.1:4173/?provider=first&workspace=1`. The preview uses synthetic HA state and media. Commands throw, and the browser-test harness blocks external/printer requests. Browser binaries, downloaded fixtures, test traces and generated archives stay out of Git.

## Changes

Keep device discovery and normalized telemetry separate from presentation. Preserve the official controls and their confirmations through public configuration and HA lifecycle interfaces. Do not vendor the provider, access its private methods/DOM, or add printer polling/raw commands. See [architecture](docs/development/ARCHITECTURE.md) and [compatibility](docs/development/COMPATIBILITY.md).

Run checks appropriate to the change; use the actual-provider browser tests for composition, camera and layout changes. Record observable behavior and validation in the changelog. Live HA/hardware checks and synthetic tests are distinct evidence.

## Packages

HACS validation and release publishing are described in [publishing](docs/PUBLISHING.md). `npm run release:prepare` verifies the local release assets without publishing.

`npm run release:local` builds the install/review ZIP from the current `dist/` and documentation. Prefer `npm run check` to build and verify everything together.

After committing a clean checkout, `npm run package:github` creates a source ZIP and Git bundle of branches/tags, with checksums, under `artifacts/github/`. See [publishing](docs/PUBLISHING.md). The bundle retains history; the ZIP contains the committed source tree without local caches or `.git/`.
