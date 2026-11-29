# HACS installation and release publishing

Repository: https://github.com/Desterly/snapmaker-u1-showcase

## Repository metadata

After authenticating the GitHub CLI, preview and apply the required repository metadata:

```sh
gh auth status
npm run github:configure
npm run github:configure -- --apply
```

This sets the description and topics from `package.json` and enables issues. The repository must be public. The GitHub MIT license recognition and existing README screenshot satisfy the corresponding source requirements. The official HACS action remains the authoritative validation result.

## Push and validate

```sh
git push -u origin main
gh workflow run hacs.yml --repo Desterly/snapmaker-u1-showcase --ref main
```

`HACS validation` runs the official `hacs/action`, category `plugin`, with no ignored checks or PR comments. It runs on pushes, PRs, weekly/manual triggers and as a reusable release gate. `Verify frontend and local release` checks types, units, build provenance, committed output, deterministic packaging and real-provider Chromium/Firefox tests.

## Publish a GitHub release

The prepared version is **0.1.0-alpha.5**. Existing alpha.1–alpha.4 tags are historical and remain unchanged. The new tag is created only when publishing the new release.

```sh
gh workflow run release.yml --repo Desterly/snapmaker-u1-showcase --ref main
```

Or open Actions → **Publish GitHub release** → **Run workflow** on `main`. The workflow waits for HACS validation and the full verification workflow. It downloads that same run's verified build artifacts, checks their version, license, source JS and checksums, then creates a GitHub release targeting the workflow commit. A version containing `-` is marked as a prerelease. Existing version tags cause publication to fail rather than being replaced.

Published assets: `snapmaker-u1-showcase.js`, its `SHA256SUMS`, the review ZIP and its checksum, `LICENSE` and `THIRD_PARTY_NOTICES.md`. HACS installs the single JS resource; the ZIP is an optional review/archive package.

Locally, use `npm ci && npm run check && npm run release:prepare` to inspect the release plan without publishing. The `--publish` path is reserved for the gated GitHub workflow. For future releases, update the package/lockfile and runtime version, release notes, changelog and manual-resource cache example; check, commit, push, then run the workflow.

## Install as a HACS custom repository

In HACS → top-right menu → **Custom repositories**, add `https://github.com/Desterly/snapmaker-u1-showcase` as **Dashboard**, then download it. Select the default branch or enable beta versions for alpha releases. See [installation and migration](../INSTALLATION.md). Custom installation is independent of default-marketplace inclusion.

## Default-marketplace submission

Before submitting to [hacs/default](https://github.com/hacs/default), confirm:

- Public repository, description and topics present, issues enabled, MIT recognized by GitHub.
- `HACS validation` passes with no errors or ignored checks.
- A full GitHub release exists after the validation run, with the correct standalone JS asset.
- Real HACS installation, resource registration, dashboard creation, update and removal work with the separately installed Ironoxx prerequisite.

Then add `Desterly/snapmaker-u1-showcase` in alphabetical order to the `plugin` list in a fork of `hacs/default` and complete its current PR template. Submit from a branch based on their current default branch and allow maintainer edits. Acceptance is managed by HACS; publishing a repository/release does not automatically list it in the marketplace.

References: [plugin structure](https://www.hacs.xyz/docs/publish/plugin/), [general requirements](https://www.hacs.xyz/docs/publish/start/), [HACS action](https://www.hacs.xyz/docs/publish/action/) and [submission requirements](https://www.hacs.xyz/docs/publish/include/).

## Source handoff packages

After committing a clean checkout, `npm run package:github` creates a source ZIP, Git bundle and checksums under ignored `artifacts/github/`. `npm run check` creates install/review packages under `artifacts/release/`. Source packages retain the committed source/history for backup; they are not HACS installation ZIPs.
