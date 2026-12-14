# Design

## Context

See [proposal.md](proposal.md) for motivation and the four spec deltas for the behaviour contracts. The relevant current state is narrow:

- `packages/ui/src/styles/typography.css` publishes the article stack through `--nf-font-family-blog-post`; `BlogArticle` already reads that property through its own `--nf-layout-blog-article-font-family` default. No layout source needs to change to switch the typeface.
- The Fontsource API metadata identifies the three current families as `Outfit`, `Jost` and `Geist Mono`, with Jost exposing weights `100`–`900`, normal and italic styles, and Latin subsets. The npm packages publish their CSS families as `Outfit Variable`, `Jost Variable` and `Geist Mono Variable` (and static `Outfit`, `Jost`, `Geist Mono`).
- Astro 7.4.1's Fontsource provider accepts the API family name. It only tries stripping a `Variable` suffix as a retry when the API cannot resolve a name; the docs currently teach that suffix despite the API not publishing it.
- The docs site is the integration test for the package: its Astro font configuration, its package manifest, its example pages and the typography page all currently name Plus Jakarta Sans.

## Goals / Non-Goals

**Goals:**

- Make Jost the typeface named by the library's published article stack without changing the layout's property surface.
- Make every documented Astro `name` field use the family name the Fontsource API returns.
- Keep both supported font-loading routes coherent: the Fontsource package import route and the Astro Fontsource provider route.
- Keep the docs site building against the real package exports, with its own configuration demonstrating the corrected names.

**Non-Goals:**

- No layout or component source changes beyond the article font value it resolves.
- No change to the general Outfit family, the Geist Mono family, weights or other article typography.
- No new font files, `@font-face` rules, cascade layers, custom properties, exports or runtime dependencies.
- No change to the CSS stacks' variable-family names or to the npm package names; only the Astro `name` field is losing the suffix.

## Decisions

### D1 — Keep the variable-first article stack and swap its family to Jost

`--nf-font-family-blog-post` becomes `"Jost Variable", "Jost", system-ui, -apple-system, sans-serif`. The order preserves the existing contract: a consumer using `@fontsource-variable/jost` gets the variable face first, a consumer using the static package still works, and a consumer loading nothing falls through to the system stack.

_Alternative considered:_ naming only `Jost Variable`. Rejected because it drops the static-package route and the existing fallback contract. _Alternative considered:_ naming only `Jost`. Rejected because the variable Fontsource package publishes its `@font-face` as `Jost Variable`, so the variable build would not match.

### D2 — Use Fontsource API names for `name`, and keep npm CSS names for stacks

The Astro configuration and documentation snippet will use `name: "Outfit"`, `name: "Jost"` and `name: "Geist Mono"`. Those are the values the provider resolves against Fontsource's API. The documented CSS stacks continue to begin with `Outfit Variable`, `Jost Variable` and `Geist Mono Variable`, because those are the families the npm packages' `@font-face` rules actually declare. These are two separate namespaces, and the docs need to distinguish them rather than applying one spelling everywhere.

_Alternative considered:_ keep `Outfit Variable` etc. and rely on Astro's retry behavior. Rejected because it documents a fallback path as the normal configuration and the user specifically wants the API names. _Alternative considered:_ strip `Variable` from the CSS stacks too. Rejected because it would stop matching the variable Fontsource packages.

### D3 — Replace the optional peer package rather than add a fourth

`@fontsource-variable/plus-jakarta-sans` is replaced by `@fontsource-variable/jost` in `packages/ui/package.json` and its metadata, and in the docs package. The library still advertises only the three Fontsource packages that supply its three named families, all optional, and still ships no font file. Keeping the old package would leave a stale optional peer that no library font names.

### D4 — Update the docs in the same change

The docs `astro.config.mjs`, typography page, BlogArticle page, example pages, README and lockfile move with the library. This is not follow-up cleanup: the docs build is the only integration check in the repository, and a docs page that still names Plus Jakarta Sans would directly contradict the shipped stack. The standalone typography example keeps importing a third Fontsource package for the package-route demonstration, now Jost.

### D5 — The cascade and public surface stay unchanged

Only the value of an existing `:root` custom property changes. The property stays `--nf-font-family-blog-post`, its layer remains `nosferatu.typography`, and the source carries no new selector or specificity. Astro's configured family remains an unlayered `:root` rule, so unlayered consumer overrides keep winning as required by invariant 3. Invariant 1's `--nf-` prefix and invariant 7's no-font-files/only-published-files promises are unchanged. No invariant is bent.

## Risks / Trade-offs

- [A consumer relying on the old library-named Plus Jakarta Sans sees a different article face] → This is the intended breaking change. The typography documentation and release note should name Jost and its package; a consumer who wants the old appearance can keep Plus Jakarta Sans loaded and override `--nf-font-family-blog-post` (or configure it under the same library property).
- [The Astro Fontsource provider might not resolve the suffix-free names] → Verified against the installed provider and Fontsource API metadata; `pnpm build` must fetch and declare the three families, and the built docs must show the Jost `@font-face` and the article prose in Jost. If a future Astro release changes this, the rollback is the known "Variable" names, but that would be a separate compatibility decision.
- [The docs build needs Jost from the Fontsource CDN/API] → This is the existing build-time font-source cost, shared with the other two families; Astro caches fetched files. The lockfile and `pnpm build` are the checks.
- [A stale `plus-jakarta-sans` reference survives in prose, examples, manifest or lockfile] → Grep the workspace for `Plus Jakarta`, `plus-jakarta-sans` and `Variable` in Astro `name` fields; the only expected `Jost` stack mentions of `Variable` are CSS family names.

## Migration Plan

1. Update the library stack and optional peer metadata, then the docs configuration, package manifest, examples and pages.
2. Run `pnpm install` to replace the docs dependency and refresh `pnpm-lock.yaml`.
3. Verify with `pnpm build`, `pnpm pack:check` and `pnpm --filter docs check`, then inspect the built BlogArticle example's font-face and computed prose font and the docs config's `name` values.
4. Rollback is a revert of the changed files and lockfile. There is no data or runtime migration; fonts are build artifacts only.
5. In the release notes, call out that the default `--nf-font-family-blog-post` family changed from Plus Jakarta Sans to Jost and that consumers can override the property to retain the old face.

## Open Questions

None.
