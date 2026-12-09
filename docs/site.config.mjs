/**
 * Where the documentation site is published. Kept in its own module so the
 * Astro config and the build's URL rewrite read the same values.
 *
 * GitHub Pages serves a project site from `/<repository>/`, so the site needs
 * a `base` path and every root-relative URL has to carry it.
 */
export const site = "https://renangirotto.github.io";
export const base = "/nosferatu/";
