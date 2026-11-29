# GitHub and HACS publishing

Repository: https://github.com/Desterly/snapmaker-u1-showcase

## First GitHub push

The local `main` branch contains the source, built frontend, licenses, examples, tests and GitHub Actions workflows. Generated archives, test fixtures and local editor/environment files are ignored. Existing release tags are retained locally.

From the project folder, inspect and push:

```sh
git status --short
git remote -v
git push -u origin main
```

`origin` should be `https://github.com/Desterly/snapmaker-u1-showcase.git`. If it has not been configured, run `git remote add origin https://github.com/Desterly/snapmaker-u1-showcase.git` first. A repository created without an initial README/license allows this first push directly. If the remote contains commits, fetch and reconcile them before pushing. Do not force-push over remote work.

The push workflow verifies types, unit tests, the committed build, deterministic release packaging and actual-provider Chromium/Firefox tests. Review its result on GitHub. The compatibility workflow provides a weekly/manual upstream review; neither workflow publishes a release or changes compatibility metadata.

Suggested repository description: **A Home Assistant workspace for the Snapmaker U1, using official Ironoxx controls.** Suggested topics: `home-assistant`, `hacs`, `lovelace`, `snapmaker`, `snapmaker-u1`, `3d-printing`.

## Local handoff packages

```sh
npm ci
npm run check
# Commit all intended changes before creating the source packages.
npm run package:github
```

- `dist/snapmaker-u1-showcase.js`: standalone HA frontend resource.
- `artifacts/release/`: install/review ZIP, unpacked files and checksums.
- `artifacts/github/snapmaker-u1-showcase-source.zip`: committed source with one top-level project directory.
- `artifacts/github/snapmaker-u1-showcase.bundle`: Git branches, tags and history. It can be cloned with `git clone snapmaker-u1-showcase.bundle snapmaker-u1-showcase`.
- `artifacts/github/SHA256SUMS`: source package checksums.

Push the Git repository itself; uploading a ZIP through the GitHub file editor does not preserve its history. Source packages are for backup/handoff and are not HACS installation ZIPs.

## Future releases

Keep existing version tags immutable. For a new product release, update the package/lockfile and `src/config.ts` version, changelog and installation cache example. Run checks, commit, then create the matching version tag. Attach the standalone `snapmaker-u1-showcase.js`, its checksum, license notices and optionally the review ZIP to a GitHub release. Use a prerelease designation while the product remains alpha. Historical tags refer to their original source/build, not the later documentation preparation commit.

A release is a separate action from the first source push. No automatic release workflow or marketplace submission is configured.

## HACS preparation

[HACS dashboard-plugin requirements](https://www.hacs.xyz/docs/publish/plugin/) require a built JavaScript file in `dist/` or the repository root matching the repository name. This repository supplies `dist/snapmaker-u1-showcase.js`, root `hacs.json`, a README and license. Default-branch downloading is enabled for initial custom-repository testing.

Once the code is public on GitHub, add the repository URL through HACS **Custom repositories**, category **Dashboard**. Test installation, resource registration, dashboard creation, updates and removal on a real HA instance. Keep the Ironoxx prerequisite explicit. A release marked as prerelease may require selecting beta versions in HACS.

Default-marketplace inclusion is a separate review. Before requesting it, verify the [general requirements](https://www.hacs.xyz/docs/publish/start/) and [default-repository submission process](https://www.hacs.xyz/docs/publish/include/), set the GitHub description/topics, run the current HACS validation action and resolve its findings. Only public GitHub repositories work with HACS. Passing the local build does not establish marketplace acceptance.
