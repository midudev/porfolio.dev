import type { APIRoute } from 'astro'
import { clearSessionCookie } from '@/lib/auth/session'

export const GET: APIRoute = () => {
  return new Response(null, {
    status: 302,
    headers: {
      'Location': '/',
      'Set-Cookie': clearSessionCookie(),
    },
  })
}
