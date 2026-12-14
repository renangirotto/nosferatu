# Spec Delta

## MODIFIED Requirements

### Requirement: Shipped source resolves without consumer configuration

Every module specifier in published source SHALL resolve in a consuming project with no configuration of its own. A specifier SHALL therefore be one of: a bare specifier that the package itself declares, a relative path, or a module the consumer's Astro build provides at build time — a virtual module under the `astro:` and `virtual:astro:` namespaces, which Astro registers whenever it builds, whether or not the project uses the feature behind it. Published source SHALL NOT use a path alias, even for type-only imports, because the alias is defined by the library's own TypeScript configuration, which a consumer never loads. Published source SHALL NOT depend on a package the library does not declare, and a specifier the consumer's build does not provide SHALL NOT appear.

#### Scenario: A consumer needs no aliases

- **WHEN** a consuming Astro project with a default TypeScript configuration builds and type-checks a page using the library
- **THEN** every import inside the library's source resolves, and no prop type silently widens to `any`

#### Scenario: The alias is for unpublished code only

- **WHEN** the library's `tsconfig.json` is inspected
- **THEN** it maps `@/*` to `./src/*` for local type-checking, and no file under `src/components/` uses that alias

#### Scenario: Astro's build-time modules resolve without a dependency

- **WHEN** a consuming Astro project that declares no font family builds a page from `BlogArticle`, whose source imports the modules Astro provides for its font configuration
- **THEN** the build resolves every import, the page renders, and the consuming project's manifest gains no entry for them because the library declares no such dependency and the modules come from the consumer's own Astro
