# Spec Delta

## Purpose

Defines how the repository deploys its documentation, cuts and tags a release of `astro-nosferatu`, and publishes that release to npm from GitHub Actions, including the checks each workflow performs before it acts and the repository settings the workflows depend on.

## ADDED Requirements

### Requirement: Documentation deployment is a reusable workflow

The repository SHALL provide `.github/workflows/deploy-docs.yml`, runnable with `workflow_dispatch` and reusable with `workflow_call`. It SHALL build with `pnpm build`, upload `docs/dist`, and deploy to GitHub Pages in the `github-pages` environment with `contents: read`, `pages: write` and `id-token: write`.

#### Scenario: Manual deployment

- **WHEN** a maintainer runs the **Deploy docs** workflow from the Actions tab on `main`
- **THEN** the build job succeeds, the deploy job publishes the artifact, and the run summary links to `https://renangirotto.github.io/nosferatu/`

#### Scenario: Reuse from another workflow

- **WHEN** another workflow's job grants `pages: write` and `id-token: write` and calls `deploy-docs.yml` with `uses:`
- **THEN** the called workflow builds and deploys the same artifact without further configuration

#### Scenario: Caller with too few permissions

- **WHEN** a calling job does not grant `pages: write` or `id-token: write`
- **THEN** the deployment fails rather than publishing without those permissions

#### Scenario: The deployed artifact is the built site

- **WHEN** the Pages artifact is inspected
- **THEN** it contains the contents of `docs/dist`, including `index.html`, `_astro/` and the example pages

### Requirement: The release workflow bumps, commits, tags and pushes

The repository SHALL provide `.github/workflows/release-ui.yml`, dispatched with a required `patch`, `minor` or `major` choice. It SHALL bump only `packages/ui/package.json`, commit `chore(ui): release <version>`, tag `astro-nosferatu@<version>`, and push the commit before the tag.

#### Scenario: Patch release

- **WHEN** `packages/ui/package.json` is at `0.4.1` and the workflow runs with `bump: patch`
- **THEN** the manifest becomes `0.4.2`, a commit `chore(ui): release 0.4.2` is pushed to `main`, and the tag `astro-nosferatu@0.4.2` points at that commit

#### Scenario: Minor and major releases

- **WHEN** the workflow runs with `bump: minor` or `bump: major`
- **THEN** the version changes according to semver, and the tag uses the full new version

#### Scenario: A version cannot be released twice

- **WHEN** `astro-nosferatu@<current version>` already exists as a tag
- **THEN** the workflow fails before changing the manifest

#### Scenario: Only main releases

- **WHEN** the workflow is dispatched on a branch other than `main`
- **THEN** it fails before changing the manifest

#### Scenario: A rejected branch push leaves no tag

- **WHEN** the branch push is rejected by branch protection
- **THEN** the tag has not been pushed, so the remote has neither the commit nor the tag

### Requirement: Publishing uses npm trusted publishing

The repository SHALL provide `.github/workflows/publish-npm.yml`, runnable with `workflow_dispatch` and `workflow_call` with a required tag input. It SHALL verify the tag against the manifest, refuse an already-published version, and publish `packages/ui` with `npm publish --access public` using npm trusted publishing (`id-token: write`, no stored token, no `registry-url`).

#### Scenario: Publish a release tag

- **WHEN** the workflow runs with `ref: astro-nosferatu@0.4.2` and the manifest says `0.4.2`
- **THEN** npm receives the package, and the published version carries a provenance attestation

#### Scenario: The ref must match the manifest

- **WHEN** the input ref is `astro-nosferatu@0.4.2` but the manifest at that tag says `0.4.1`
- **THEN** the workflow fails before publishing

#### Scenario: An existing version is not overwritten

- **WHEN** the version is already on the registry
- **THEN** the workflow fails before publishing

#### Scenario: No long-lived credential

- **WHEN** the workflow file and the repository secrets are inspected
- **THEN** no npm token is configured or referenced, and the only write permission granted for publishing is `id-token: write`

### Requirement: A release can publish and deploy in one run

`release-ui.yml` SHALL call `publish-npm.yml` when `publish` is true, passing the new tag, and SHALL call `deploy-docs.yml` when `deploy_docs` is true, granting each called workflow the permissions it needs. The called workflows SHALL run only after the release job has pushed the tag.

#### Scenario: One dispatch does everything

- **WHEN** the workflow runs with `publish` and `deploy_docs` both true
- **THEN** it bumps and tags, publishes that tag to npm, and deploys the docs, in that order

#### Scenario: Skipping the optional steps

- **WHEN** `publish` is false and `deploy_docs` is false
- **THEN** only the bump, commit, tag and push run

### Requirement: The workflows document their repository settings

The workflow files SHALL state, in comments beside the relevant code, the repository settings they depend on: that GitHub Pages must use **GitHub Actions** as its source, that the npm trusted publisher must list both `release-ui.yml` and `publish-npm.yml` because npm validates the calling workflow under `workflow_call`, and that `main` must accept the bot's push. A maintainer SHALL be able to configure the repository from the workflow files alone.

#### Scenario: Settings are discoverable

- **WHEN** a maintainer opens `deploy-docs.yml`, `publish-npm.yml` or `release-ui.yml`
- **THEN** the settings that must exist outside the repository are named at the top of each file

#### Scenario: npm validates the caller

- **WHEN** the trusted publisher is configured only for `publish-npm.yml` and a release runs through `release-ui.yml`
- **THEN** the workflow files document that a second trusted publisher entry for `release-ui.yml` is required

### Requirement: Workflows run the repository's checks

Every workflow SHALL install with `pnpm install --frozen-lockfile` and run on a GitHub-hosted runner with Node 24. A publish SHALL not proceed when the version check fails, and a release SHALL not proceed when the tag or branch check fails.

#### Scenario: Lockfile drift stops the run

- **WHEN** `pnpm-lock.yaml` is out of date with the manifests
- **THEN** every workflow fails at install instead of re-resolving dependencies

#### Scenario: Publish checks run before the upload

- **WHEN** a publish is dispatched with a wrong tag or an existing version
- **THEN** the log names the failing check and no `npm publish` request is made
