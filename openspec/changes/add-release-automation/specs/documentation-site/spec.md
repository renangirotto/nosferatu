# Spec Delta

## ADDED Requirements

### Requirement: The documentation site is published under the Pages base path

The documentation site SHALL be built for the GitHub Pages project path `/nosferatu/` on `https://renangirotto.github.io`, with the production URL values in `docs/site.config.mjs`. Every root-absolute URL in the built HTML SHALL carry that base, and internal links written in MDX SHALL resolve under it.

#### Scenario: Root-relative URLs carry the base

- **WHEN** `pnpm build` has run and the generated HTML is searched for `href="/…"`, `src="/…"` and `content="/…"` values
- **THEN** every one of them starts with `/nosferatu/`, apart from protocol-relative URLs and fragments

#### Scenario: Content links work under the prefix

- **WHEN** `docs/dist` is served so that its root is reachable at `/nosferatu/`, and a reader opens `/nosferatu/styles/` and follows the Container link
- **THEN** `/nosferatu/components/container/` opens, not a path outside `/nosferatu/`

#### Scenario: Component output works under the prefix

- **WHEN** a reader opens `/nosferatu/` and uses a navbar demo and a button demo, and clicks the logo
- **THEN** each request stays inside `/nosferatu/`, including the logo's default `href="/"`, the demo links and the favicon link

#### Scenario: The current-item demo still renders

- **WHEN** a reader opens `/nosferatu/components/navbar/`
- **THEN** the Navbar demo that relies on automatic current-item matching marks its Navbar item `aria-current="page"`

#### Scenario: Local development keeps working

- **WHEN** a maintainer runs `pnpm dev` and opens the printed local URL
- **THEN** the site is served under `/nosferatu/` and the pages it links to from its content resolve
