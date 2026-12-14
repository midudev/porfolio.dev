import type { APIRoute } from 'astro'
import { getAuthorizationUrl } from '@/lib/auth/github'

export const GET: APIRoute = ({ url }) => {
  const redirectUri = new URL('/api/auth/callback', url.origin).toString()
  const authUrl = getAuthorizationUrl(redirectUri)
  return Response.redirect(authUrl, 302)
}
