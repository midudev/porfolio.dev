import { kvGet, kvPut } from '@/lib/cloudflare/kv'
import { GITHUB_TOKEN } from 'astro:env/server'

export const SPONSOR_URL = 'https://github.com/sponsors/midudev'
const CACHE_KEY = 'cache:sponsors'
const CACHE_TTL_MS = 60 * 60 * 1000 // 1 hour

export interface Sponsor {
  username: string
  name?: string
  avatarUrl: string
}

interface CachedSponsors {
  sponsors: Sponsor[]
  fetchedAt: number
}

// Static fallback in case the API is unavailable
const FALLBACK_SPONSORS: Sponsor[] = [
  { username: 'SergioAcostaTer', name: 'Sergio Acosta', avatarUrl: 'https://github.com/SergioAcostaTer.png?size=80' },
  { username: 'soy-daniel-hidalgo', name: 'Daniel Hidalgo', avatarUrl: 'https://github.com/soy-daniel-hidalgo.png?size=80' },
  { username: 'x1xhlol', avatarUrl: 'https://github.com/x1xhlol.png?size=80' },
  { username: 'ChristianUtria', name: 'Christian Utria', avatarUrl: 'https://github.com/ChristianUtria.png?size=80' },
]

const SPONSORS_QUERY = `{
  user(login: "midudev") {
    sponsorshipsAsMaintainer(first: 100, activeOnly: true) {
      nodes {
        sponsorEntity {
          ... on User { login name avatarUrl }
          ... on Organization { login name avatarUrl }
        }
        privacyLevel
      }
    }
  }
}`

interface GraphQLResponse {
  data?: {
    user?: {
      sponsorshipsAsMaintainer?: {
        nodes: {
          sponsorEntity: { login: string; name: string | null; avatarUrl: string } | null
          privacyLevel: 'PUBLIC' | 'PRIVATE'
        }[]
      }
    }
  }
}

export async function fetchSponsors(): Promise<Sponsor[]> {
  // Try KV cache first
  try {
    const cached = await kvGet<CachedSponsors>(CACHE_KEY)
    if (cached && (Date.now() - cached.fetchedAt) < CACHE_TTL_MS) {
      return cached.sponsors
    }
  } catch {
    // KV unavailable, continue to API
  }

  const token = GITHUB_TOKEN
  if (!token) return FALLBACK_SPONSORS

  try {
    const res = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'User-Agent': 'porfolio.dev',
      },
      body: JSON.stringify({ query: SPONSORS_QUERY }),
    })

    if (!res.ok) return FALLBACK_SPONSORS

    const json = await res.json() as GraphQLResponse
    const nodes = json.data?.user?.sponsorshipsAsMaintainer?.nodes ?? []

    const fetched: Sponsor[] = nodes
      .filter(n => n.privacyLevel === 'PUBLIC' && n.sponsorEntity)
      .map(n => ({
        username: n.sponsorEntity!.login,
        name: n.sponsorEntity!.name ?? undefined,
        avatarUrl: n.sponsorEntity!.avatarUrl,
      }))

    if (fetched.length > 0) {
      // Await the write: a Worker cancels pending fetches once the response is sent
      await kvPut(CACHE_KEY, { sponsors: fetched, fetchedAt: Date.now() } satisfies CachedSponsors).catch(() => {})
    }

    return fetched.length > 0 ? fetched : FALLBACK_SPONSORS
  } catch {
    return FALLBACK_SPONSORS
  }
}
