import type { GitHubUser } from '../types'

import { GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET } from 'astro:env/server'

export function getAuthorizationUrl(redirectUri: string): string {
  const params = new URLSearchParams({
    client_id: GITHUB_CLIENT_ID ?? '',
    redirect_uri: redirectUri,
    scope: 'read:user',
  })
  return `https://github.com/login/oauth/authorize?${params}`
}

export async function exchangeCodeForToken(code: string, redirectUri: string): Promise<string | null> {
  const res = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'User-Agent': 'porfolio.dev',
    },
    body: JSON.stringify({
      client_id: GITHUB_CLIENT_ID,
      client_secret: GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: redirectUri,
    }),
  })

  if (!res.ok) return null
  const data = await res.json() as { access_token?: string; error?: string }
  if (data.error) return null
  return data.access_token ?? null
}

export async function getGitHubUser(accessToken: string): Promise<GitHubUser | null> {
  const res = await fetch('https://api.github.com/user', {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Accept': 'application/vnd.github+json',
      'User-Agent': 'porfolio.dev',
    },
  })

  if (!res.ok) return null
  return res.json() as Promise<GitHubUser>
}
