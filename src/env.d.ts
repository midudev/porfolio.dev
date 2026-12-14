/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />

declare namespace App {
  interface Locals {
    user?: import('./lib/types').SessionPayload
    subdomain?: string
    subdomainAvailable?: boolean
  }
}

