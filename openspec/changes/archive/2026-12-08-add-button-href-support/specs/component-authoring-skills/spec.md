# Spec Delta

## MODIFIED Requirements

### Requirement: component-doc covers documenting a component

`component-doc` SHALL state that it documents only the components that live in `packages/ui/src/components/`, and that layouts, html files and stylesheets are out of its scope. It SHALL describe how to add or update a component's page under `docs/src/content/docs/components/`: the file name and frontmatter, importing the component through the package name only, the fixed section order (title, short description, a light-and-dark paragraph followed by the docs site's dark/light switch, `Usage`, `Color variants`, `States`, `Icons`, `Link`, `Props`, `CSS Variables` with a `Theming` subsection), which sections are conditional and when to drop them, including that `Link` is carried only by a component that renders a second element a link selects, one third-level heading per state under `States` so each state appears in the table of contents, the four-column props table followed by a line naming each native element the component renders, the code-block convention (title is only the extension, terminal frame, import and usage in one block), the writing rules (short and direct; no animation internals, style-loading or `data-ui-*` explanations; no scoped-styles or content section), the fact that the sidebar autogenerates, and verifying with `pnpm --filter docs check` and `pnpm build`. It SHALL use the current Button page as its worked example, SHALL state that a native attribute the component only forwards is not listed as one of its own props, and SHALL state that it does not change library source.

#### Scenario: Documenting a component from the skill alone

- **WHEN** an agent is asked to document an existing component and follows `component-doc` without further instruction
- **THEN** it produces one `.mdx` page under `docs/src/content/docs/components/` that imports the component by package name, follows the fixed section order, renders the component live, lists its props in the four-column table, and builds cleanly with `pnpm build`

#### Scenario: Scope is explicit

- **WHEN** an agent is asked to document a layout or a stylesheet and reads `component-doc`
- **THEN** the skill tells it that only components under `packages/ui/src/components/` are in its scope

#### Scenario: Docs skill stays out of the library

- **WHEN** an agent follows `component-doc`
- **THEN** it is directed to `component-build` for any component change instead of editing `packages/ui/src/`

#### Scenario: Relative imports are refused

- **WHEN** a reader checks `component-doc` for how to import a component into a docs page
- **THEN** it requires `astro-nosferatu/components/<Name>.astro` and explicitly forbids relative paths into `packages/ui/src`

#### Scenario: A second element form gets its own section

- **WHEN** an agent documents a component that renders one element by default and another when a prop selects it, and follows `component-doc`
- **THEN** it places a `Link` section between `Icons` and `Props`, holding one code block and that markup rendered live, and its props table is followed by one line naming both native elements

#### Scenario: A forwarded native attribute is not a prop

- **WHEN** an agent documents a component whose native attribute is only forwarded to the element, such as `type` on `Button`
- **THEN** `component-doc` keeps that attribute out of the props table and documents it only through the line naming the native element
