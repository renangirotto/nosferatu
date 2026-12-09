# Proposal

## Why

The repository has no CI/CD. The documentation site is only ever seen locally, a release is a hand-run `npm version` plus a hand-pushed tag, and publishing to npm is a manual `npm publish` from whichever machine holds a long-lived token. That makes three routine jobs depend on one person's local setup: the docs cannot be read online, the tag and the published version can drift apart, and the npm credential is a secret that has to be rotated.

GitHub Actions can do all three from the repository itself: build `docs/` and publish it to Pages, bump and tag `astro-nosferatu` from a chosen semver part, and publish that tag to npm without storing a token.

## What Changes

- Add a **reusable documentation deployment workflow** (`.github/workflows/deploy-docs.yml`): `workflow_dispatch` for a manual run and `workflow_call` so another workflow can reuse it. It installs the workspace, runs `pnpm build`, uploads `docs/dist`, and deploys the artifact with the official Pages actions. It requests `pages: write` and `id-token: write` and uses the `github-pages` environment.
- Add a **release workflow** (`.github/workflows/release-ui.yml`): a `workflow_dispatch` input selects `patch`, `minor` or `major`; the job bumps `packages/ui/package.json` with `npm version`, commits `chore(ui): release <version>`, tags `astro-nosferatu@<version>`, and pushes the commit and then the tag. It refuses to run outside `main` and refuses a version that is already tagged. Optional boolean inputs call the publish and docs workflows.
- Add a **publish workflow** (`.github/workflows/publish-npm.yml`): `workflow_dispatch` with a tag input, plus `workflow_call`. It checks out the tag, verifies the tag equals `astro-nosferatu@<version>` from the manifest, refuses a version already on the registry, and publishes with `npm publish`. Authentication is **npm trusted publishing (OIDC)**: no `NPM_TOKEN`, no `registry-url`, and `id-token: write` on the job.
- Make the **docs site deployable at the GitHub Pages project path** `https://renangirotto.github.io/nosferatu/`: set `site` and `base`, keep author-written links relative so they work under the path, and rewrite the root-absolute URLs that components emit (the library's `NavLogo` default `href="/"`, the favicon link, demo links) after `astro build`. The Navbar page's current-item demo derives its href from `import.meta.env.BASE_URL` so the live current state still renders.
- Document the repository-side setup in the workflows themselves: Pages source must be **GitHub Actions**, the trusted publisher must be registered for **both** `release-ui.yml` (calling workflow) and `publish-npm.yml` (manual run), and `main` must allow the bot's push.

**Not a breaking change for consumers.** No published source changes: the library's components, styles, exports and tarball contents are untouched. The docs site gains a base path and a post-build URL rewrite, which only affect the deployed documentation.

## Non-goals

- **No pull-request CI workflow.** `pnpm lint`, `pnpm format:check`, `pnpm build` and `pnpm --filter docs check` stay the documented checks; gating them on every PR is a separate change.
- **No changesets or release-please.** One published package, one semver bump, one tag: a `workflow_dispatch` choice input is enough.
- **No GitHub Release or changelog generation.** The workflow creates the git tag only.
- **No `NPM_TOKEN` fallback.** The workflows use OIDC only; a token path can be added later if trusted publishing is unavailable.
- **No custom domain.** The site is published at the repository's Pages path. Adding a domain changes `docs/site.config.mjs` and is a separate decision.
- **No branch protection changes or PR-based releases.** The release pushes to `main`; the repository owner decides how to allow that.
- **No library version bump or feature work.** The version bump happens only when the release workflow is run.

## Capabilities

### New Capabilities

- `release-automation`: the three GitHub Actions workflows, what each one triggers, what it verifies before acting, how the release tag is shaped, how npm authentication works, and which repository settings they depend on.

### Modified Capabilities

- `documentation-site`: the site now builds for a sub-path deployment, so its generated URLs must carry the Pages base path and its live demos must resolve inside it.

## Impact

- `.github/workflows/`: three new workflow files (`deploy-docs.yml`, `release-ui.yml`, `publish-npm.yml`).
- `docs/astro.config.mjs`: `site`, `base`, imported from the new `docs/site.config.mjs`.
- `docs/package.json`: `build` runs `astro build` and then `docs/scripts/rewrite-base-urls.mjs`.
- `docs/src/content/docs/**/*.mdx`, `docs/src/pages/examples/blog-article.astro`: internal links become relative; the Navbar demo uses the base path for its current item.
- `packages/ui/package.json`: unchanged in the repository, but the release workflow rewrites its `version` when run.
- Repository settings (not code): Pages source, `github-pages` environment, trusted publisher entries on npmjs.com, Actions write permission or branch-protection exemption.
