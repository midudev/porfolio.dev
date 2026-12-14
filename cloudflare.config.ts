import { defineConfig } from "cf/config";

/**
 * Secret-like files were detected but not read or migrated: .dev.vars, .env, dist/server/.dev.vars. Only `secrets.required` entries are migrated.
 * @see https://developers.cloudflare.com/workers/configuration/secrets/
 */

export default defineConfig({
	worker: {
		name: "porfolio-dev",
		// Same date the @astrojs/cloudflare 14 build deployed with (it had none in wrangler.json)
		compatibilityDate: "2026-11-10",
		compatibilityFlags: [
			"nodejs_compat",
		],
		assets: {
			notFoundHandling: "404-page",
		},
	},
});
