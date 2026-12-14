import type { APIRoute } from 'astro'
import { exchangeCodeForToken, getGitHubUser } from '@/lib/auth/github'
import { createSessionToken, getSessionCookie } from '@/lib/auth/session'
import { kvGet, kvPut } from '@/lib/cloudflare/kv'
import type { UserRecord } from '@/lib/types'

export const GET: APIRoute = async ({ url, redirect }) => {
  const code = url.searchParams.get('code')
  if (!code) {
    return redirect('/?error=no_code')
  }

  const redirectUri = new URL('/api/auth/callback', url.origin).toString()

  const accessToken = await exchangeCodeForToken(code, redirectUri)
  if (!accessToken) {
    return redirect('/?error=token_exchange')
  }

  const ghUser = await getGitHubUser(accessToken)
  if (!ghUser) {
    return redirect('/?error=github_user')
  }

  // Check if user exists, update username if changed
  const existing = await kvGet<UserRecord>(`user:${ghUser.id}`)

  if (existing) {
    if (existing.githubUsername !== ghUser.login) {
      await kvPut(`user:${ghUser.id}`, {
        ...existing,
        githubUsername: ghUser.login,
        avatarUrl: ghUser.avatar_url,
      })
    }
  } else {
    await kvPut(`user:${ghUser.id}`, {
      subdomain: null,
      githubUsername: ghUser.login,
      avatarUrl: ghUser.avatar_url,
      createdAt: new Date().toISOString(),
    } satisfies Omit<UserRecord, 'subdomain'> & { subdomain: string | null })
  }

  const token = await createSessionToken({
    githubId: ghUser.id,
    username: ghUser.login,
    avatarUrl: ghUser.avatar_url,
  })

  return new Response(null, {
    status: 302,
    headers: {
      'Location': '/dashboard',
      'Set-Cookie': getSessionCookie(token),
    },
  })
}
