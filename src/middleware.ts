import { defineMiddleware } from 'astro:middleware'
import { verifySessionToken, getTokenFromCookies } from '@/lib/auth/session'
import { kvGet } from '@/lib/cloudflare/kv'
import type { SubdomainRecord } from '@/lib/types'

const MAIN_HOST = 'porfolio.dev'
const PROTECTED_ROUTES = ['/dashboard', '/es/dashboard']

export const onRequest = defineMiddleware(async (context, next) => {
  const { request, locals, redirect, url } = context
  const hostname = request.headers.get('host') ?? ''

  // Detect subdomain (works in dev with localhost too)
  const subdomain = extractSubdomain(hostname)

  if (subdomain) {
    const record = await kvGet<SubdomainRecord>(`sub:${subdomain}`)
    if (record && record.status === 'active' && record.target) {
      return context.redirect(record.target, 301)
    }
    // Subdomain not found — show "available" fallback
    locals.subdomain = subdomain
    locals.subdomainAvailable = true
  }

  // Auth: resolve session for all requests
  const token = getTokenFromCookies(request.headers.get('cookie'))
  if (token) {
    const session = await verifySessionToken(token)
    if (session) {
      locals.user = session
    }
  }

  // Protect routes that require auth
  if (PROTECTED_ROUTES.some(r => url.pathname.startsWith(r)) && !locals.user) {
    return redirect('/')
  }

  return next()
})

function extractSubdomain(host: string): string | null {
  const clean = host.replace(/:\d+$/, '')

  // Production: x.porfolio.dev
  if (clean.endsWith(`.${MAIN_HOST}`)) {
    const sub = clean.slice(0, -(MAIN_HOST.length + 1))
    if (sub && !sub.includes('.')) return sub
  }

  return null
}
