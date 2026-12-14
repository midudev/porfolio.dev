/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />

declare namespace App {
  interface Locals {
    user?: import('./lib/types').SessionPayload
    subdomain?: string
    subdomainAvailable?: boolean
  }
}

interface ImportMetaEnv {
  readonly GITHUB_CLIENT_ID: string
  readonly GITHUB_CLIENT_SECRET: string
  readonly CLOUDFLARE_API_TOKEN: string
  readonly CLOUDFLARE_ACCOUNT_ID: string
  readonly CLOUDFLARE_ZONE_ID: string
  readonly CLOUDFLARE_KV_NAMESPACE_ID: string
  readonly JWT_SECRET: string
  readonly GITHUB_TOKEN: string
}
