// @ts-check
import { fileURLToPath } from "node:url";
import { defineConfig, fontProviders } from "astro/config";
import starlight from "@astrojs/starlight";
import { base, site } from "./site.config.mjs";

export default defineConfig({
	site,
	base,
	/*
	 * The three families the library names, declared to Astro's font
	 * configuration under the library's own property names: the build fetches
	 * them, self-hosts them and writes an unlayered `:root` for each, which is
	 * how the site demonstrates the route a consumer follows.
	 */
	fonts: [
		{
			provider: fontProviders.fontsource(),
			name: "Outfit Variable",
			cssVariable: "--nf-font-family",
			weights: ["100 900"],
			styles: ["normal"],
			subsets: ["latin"],
			fallbacks: ["system-ui", "sans-serif"],
		},
		{
			provider: fontProviders.fontsource(),
			name: "Plus Jakarta Sans Variable",
			cssVariable: "--nf-font-family-blog-post",
			weights: ["200 800"],
			styles: ["normal", "italic"],
			subsets: ["latin"],
			fallbacks: ["system-ui", "sans-serif"],
		},
		{
			provider: fontProviders.fontsource(),
			name: "Geist Mono Variable",
			cssVariable: "--nf-font-family-code-blog-post",
			weights: ["100 900"],
			styles: ["normal"],
			subsets: ["latin"],
			fallbacks: ["ui-monospace", "monospace"],
		},
	],
	vite: {
		resolve: {
			alias: {
				"@": fileURLToPath(new URL("./src", import.meta.url)),
			},
		},
	},
	integrations: [
		starlight({
			title: "astro-nosferatu",
			// Starlight's Head has no slot, so the font markup comes from an
			// override that re-renders Starlight's own head tags.
			components: {
				Head: "./src/components/Head.astro",
			},
			customCss: ["astro-nosferatu/styles/index.css", "./src/styles/theme.css"],
			expressiveCode: {
				themes: ["dracula", "starlight-light"],
			},
			sidebar: [
				{ label: "Getting started", link: "/" },
				{ label: "Styles", link: "/styles/" },
				{ label: "Typography", link: "/typography/" },
				{
					label: "Components",
					items: [{ autogenerate: { directory: "components" } }],
				},
				{
					label: "Layouts",
					items: [{ autogenerate: { directory: "layouts" } }],
				},
				{ label: "HTML", items: [{ autogenerate: { directory: "html" } }] },
			],
		}),
	],
});
