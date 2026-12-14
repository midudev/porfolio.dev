import { defineConfig, envField } from 'astro/config'
import tailwindcss from "@tailwindcss/vite"
import cloudflare from "@astrojs/cloudflare"
import sitemap from "@astrojs/sitemap"

export default defineConfig({
  output: 'server',
  adapter: cloudflare(),
  // Read at runtime from the Worker's secrets (.dev.vars in dev), never inlined at build
  env: {
    schema: {
      GITHUB_CLIENT_ID: envField.string({ context: 'server', access: 'secret', optional: true }),
      GITHUB_CLIENT_SECRET: envField.string({ context: 'server', access: 'secret', optional: true }),
      GITHUB_TOKEN: envField.string({ context: 'server', access: 'secret', optional: true }),
      CLOUDFLARE_API_TOKEN: envField.string({ context: 'server', access: 'secret', optional: true }),
      CLOUDFLARE_ACCOUNT_ID: envField.string({ context: 'server', access: 'secret', optional: true }),
      CLOUDFLARE_ZONE_ID: envField.string({ context: 'server', access: 'secret', optional: true }),
      CLOUDFLARE_KV_NAMESPACE_ID: envField.string({ context: 'server', access: 'secret', optional: true }),
      JWT_SECRET: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
  vite: { plugins: [tailwindcss()] },
  trailingSlash: 'never',
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'es'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/dashboard') && !page.includes('/api/'),
      changefreq: 'weekly',
      priority: 0.7,
      i18n: {
        defaultLocale: 'en',
        locales: { en: 'en-US', es: 'es-ES' },
      },
      customPages: [
        'https://porfolio.dev/docs',
        'https://porfolio.dev/docs/github-pages',
        'https://porfolio.dev/docs/vercel',
        'https://porfolio.dev/docs/netlify',
        'https://porfolio.dev/docs/cloudflare-pages',
        'https://porfolio.dev/docs/render',
        'https://porfolio.dev/docs/railway',
        'https://porfolio.dev/docs/other',
        'https://porfolio.dev/report',
        'https://porfolio.dev/terms',
        'https://porfolio.dev/es',
        'https://porfolio.dev/es/docs',
        'https://porfolio.dev/es/docs/github-pages',
        'https://porfolio.dev/es/docs/vercel',
        'https://porfolio.dev/es/docs/netlify',
        'https://porfolio.dev/es/docs/cloudflare-pages',
        'https://porfolio.dev/es/docs/render',
        'https://porfolio.dev/es/docs/railway',
        'https://porfolio.dev/es/docs/other',
        'https://porfolio.dev/es/report',
        'https://porfolio.dev/es/terms',
      ],
    }),
  ],
  site: 'https://porfolio.dev',
  server: { port: 4444 },
})
