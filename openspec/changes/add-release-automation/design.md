# Design

## Authentication: trusted publishing, not a token

`publish-npm.yml` uses npm trusted publishing. The job requests `id-token: write`; the npm CLI exchanges the GitHub OIDC token for a short-lived publish credential, and npm attaches provenance automatically because the repository and package are public. No secret is stored, so there is nothing to rotate.

Constraints this imposes, all encoded in the workflow:

- npm CLI **>= 11.5.1**; the workflow runs `npm install --global npm@latest` because Node 24's bundled npm can lag behind that floor.
- The runner must be GitHub-hosted. Self-hosted runners are not supported by trusted publishing.
- `setup-node` must **not** set `registry-url`: it writes `//registry.npmjs.org/:_authToken=${NODE_AUTH_TOKEN}` to `.npmrc`, and a token there makes npm skip the OIDC exchange.
- The package must already exist on the registry. It does (`astro-nosferatu` 0.4.1).
- A trusted publisher config expires if it does not complete a publish within two days; the first run after setup should happen promptly.

A granular access token as `NPM_TOKEN` remains possible, but it means a long-lived secret with 2FA bypass and a 90-day rotation, which is what this change is trying to remove.

## Why publish is called, not triggered by the tag

A tag pushed with the repository's `GITHUB_TOKEN` does not start an `on: push: tags` workflow, so `release-ui.yml` would create a tag that the publish workflow never sees. Triggers that do fire after a bot tag (`workflow_run`, `release`) add indirection or need a PAT.

Instead `release-ui.yml` calls `publish-npm.yml` directly with `workflow_call`. That makes the dependency explicit and keeps a single `GITHUB_TOKEN`.

The cost is a documented npm quirk: when `workflow_call` is used, npm validates the **calling** workflow's filename. The package therefore needs two trusted publishers — `release-ui.yml` for a release and `publish-npm.yml` for a manual run. npm allows multiple publishers per package. Both entries use the same owner, repository and empty environment.

## Why the release pushes straight to `main`

The release is a version bump and a tag, not a code change; opening a PR for it would mean a second workflow run and a human merge between "bump" and "tag". The workflow therefore commits `packages/ui/package.json`, pushes the commit to `main`, and then pushes the tag. The branch goes first so a rejected push (protected `main`) leaves no tag on the remote; a tag that fails after the branch has moved can be pushed by hand, and the publish workflow still accepts it.

This assumes `main` allows the bot to push. If it is protected, the owner either allows GitHub Actions or changes the release flow; the workflow comments say so rather than guessing.

## Docs at a sub-path

GitHub Pages serves a project site from `/<repository>/`, so `docs/astro.config.mjs` sets:

```js
site: "https://renangirotto.github.io";
base: "/nosferatu/";
```

Both live in `docs/site.config.mjs` because the build's URL rewrite needs the same base. `base` also changes local dev to `http://localhost:4321/nosferatu/`; keeping it unconditional means the local build exercises the deployed path instead of a root path that only exists locally.

Three kinds of URL need different treatment:

1. **URLs Starlight generates** (sidebar, pagination, assets, favicon): already carry the base.
2. **URLs written in MDX**: emitted as authored. They are now relative (`../styles/`, `components/button/`), which resolves under any base and keeps `pnpm dev` working. The alternative — keeping `/styles/` and relying on a build rewrite — would leave dev broken.
3. **URLs components emit** (`NavLogo`'s default `href="/"`, the `BaseHead` favicon, the Button demo's `/components/button/`): they come from published props, not from docs source. `docs/scripts/rewrite-base-urls.mjs`, run after `astro build`, prefixes root-absolute `href`/`src` values in `dist/**/*.html` that do not already carry the base.

A rehype plugin was tried first and rejected: Astro 7's default Markdown processor (Sätteri) no longer installs `@astrojs/markdown-remark`, so `markdown.rehypePlugins` fails, and Starlight's MDX content pipeline did not run a plugin passed to an explicit `@astrojs/mdx` integration. The post-build rewrite is processor-independent and covers component output the plugin never sees.

The one URL whose meaning is computed at build time is the Navbar current-item demo: `NavItemsDesktop` compares the item `href` with `Astro.url.pathname`, which includes the base. That page derives its demo hrefs from `import.meta.env.BASE_URL`; a post-build rewrite would change the emitted `href` but not the `aria-current` decided during rendering.

## Versions and invariants

- Node 24 for every job. `engines` requires `>= 22.22`, and Node 24 is the line that ships an npm new enough for trusted publishing (the publish job still upgrades npm explicitly).
- Action majors are pinned (`checkout@v7`, `setup-node@v7`, `pnpm/action-setup@v6`, `upload-pages-artifact@v5`, `deploy-pages@v5`). Pin to commit SHAs instead if the repository adopts that policy; nothing else depends on the moving major.
- `pnpm install --frozen-lockfile` in every job, so a release cannot quietly re-resolve dependencies.
- The library is untouched: no published file, token, component or export changes, and `pnpm pack:check` output is unchanged. The docs site stays private.
