# Spec Delta

## MODIFIED Requirements

### Requirement: Fonts are an optional peer dependency

The library SHALL name the Fontsource packages that supply its three base fonts — `@fontsource-variable/outfit`, `@fontsource-variable/jost` and `@fontsource-variable/geist-mono` — as peer dependencies marked optional in its manifest, so the version range it is written against is machine-readable while no package manager installs them for a consumer or warns about their absence. The library SHALL NOT list them under `dependencies`, and SHALL NOT import them from any published source file: a consumer who wants the fonts installs the packages and imports them from their own project.

#### Scenario: Install without the fonts

- **WHEN** the library is installed into an Astro 7 project that does not install any Fontsource package
- **THEN** the install succeeds, the package manager reports no unmet or missing peer dependency for the three font packages, and nothing in the library fails to resolve

#### Scenario: Install with the fonts

- **WHEN** the same project also installs the three Fontsource packages within the declared range and imports them
- **THEN** the package manager reports no peer dependency conflict, and the fonts render

#### Scenario: The manifest says they are optional

- **WHEN** the library's package manifest is inspected
- **THEN** each of the three packages appears under `peerDependencies` with a version range and under `peerDependenciesMeta` with `"optional": true`, and none of them appears under `dependencies`

#### Scenario: No published file imports a font package

- **WHEN** the library's published `.astro` and `.css` sources are searched for `@fontsource`
- **THEN** no import or `@import` of a font package is found, so a consumer without the packages never hits an unresolved module
