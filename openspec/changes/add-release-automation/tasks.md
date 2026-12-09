# Tasks

## 1. Make the docs build deployable at the Pages path

- [x] 1.1 Add `docs/site.config.mjs` exporting `site` and `base`, and import both in `docs/astro.config.mjs`.
- [x] 1.2 Rewrite internal links in `docs/src/content/docs/**/*.mdx` and the BlogArticle example page as relative URLs, so they resolve under any base.
- [x] 1.3 Add `docs/scripts/rewrite-base-urls.mjs`, which prefixes root-absolute `href`/`src` values in `docs/dist/**/*.html` with the base, and run it from the `docs` `build` script after `astro build`.
- [x] 1.4 Make the Navbar page's current-item demo derive its hrefs from `import.meta.env.BASE_URL`, so `aria-current` still renders.

## 2. Add the workflows

- [x] 2.1 Add `.github/workflows/deploy-docs.yml` with `workflow_dispatch` and `workflow_call`, `pages`/`id-token` permissions, and a `github-pages` deployment.
- [x] 2.2 Add `.github/workflows/publish-npm.yml` with a tag input, version/tag checks, the already-published check, and an OIDC `npm publish`.
- [x] 2.3 Add `.github/workflows/release-ui.yml` with the `patch`/`minor`/`major` choice, the version bump, the atomic commit-and-tag push, and optional calls to the publish and docs workflows.

## 3. Verify

- [x] 3.1 `pnpm build` succeeds and ends with `Rewrote <n> URL(s) with the /nosferatu/ base path.`
- [x] 3.2 `Get-ChildItem docs/dist -Recurse -Filter *.html` plus a search for `(href|src|content)="/` finds no URL outside `/nosferatu/` (protocol-relative and fragment URLs aside).
- [x] 3.3 `pnpm --filter docs check` reports 0 errors, `pnpm lint` reports no problems, and `pnpm format:check` passes.
- [x] 3.4 `pnpm pack:check` lists the same library tarball as before: no docs file and no workflow enters the package.
- [x] 3.5 The three workflow files parse as YAML and expose the expected jobs.

## 4. Repository setup (manual, outside the change)

- [ ] 4.1 Settings → Pages → Build and deployment → Source: **GitHub Actions**.
- [ ] 4.2 On npmjs.com, add trusted publishers for `astro-nosferatu` with workflow filenames `release-ui.yml` and `publish-npm.yml`, owner `renangirotto`, repository `nosferatu`, environment empty, and the `npm publish` action allowed.
- [ ] 4.3 Allow the GitHub Actions bot to push to `main`, or confirm `main` is unprotected.
- [ ] 4.4 Run **Deploy docs** once and confirm `https://renangirotto.github.io/nosferatu/` serves the site with working navigation.
- [ ] 4.5 Run **Release UI** with `patch`, `publish` on, `deploy_docs` on, and confirm the tag, the npm version with provenance, and the docs deployment.
