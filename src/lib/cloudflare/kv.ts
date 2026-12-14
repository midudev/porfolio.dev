const ACCOUNT_ID = import.meta.env.CLOUDFLARE_ACCOUNT_ID
const NAMESPACE_ID = import.meta.env.CLOUDFLARE_KV_NAMESPACE_ID
const API_TOKEN = import.meta.env.CLOUDFLARE_API_TOKEN

const baseUrl = `https://api.cloudflare.com/client/v4/accounts/${ACCOUNT_ID}/storage/kv/namespaces/${NAMESPACE_ID}`

function headers() {
  return {
    'Authorization': `Bearer ${API_TOKEN}`,
    'Content-Type': 'application/json',
  }
}

export async function kvGet<T>(key: string): Promise<T | null> {
  const res = await fetch(`${baseUrl}/values/${encodeURIComponent(key)}`, {
    headers: headers(),
  })
  if (!res.ok) return null
  try {
    return await res.json() as T
  } catch {
    return null
  }
}

export async function kvPut(key: string, value: unknown, expirationTtl?: number): Promise<boolean> {
  const params = new URLSearchParams()
  if (expirationTtl) params.set('expiration_ttl', String(expirationTtl))

  const url = `${baseUrl}/values/${encodeURIComponent(key)}${params.toString() ? `?${params}` : ''}`
  const res = await fetch(url, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${API_TOKEN}`,
    },
    body: JSON.stringify(value),
  })
  return res.ok
}

export async function kvDelete(key: string): Promise<boolean> {
  const res = await fetch(`${baseUrl}/values/${encodeURIComponent(key)}`, {
    method: 'DELETE',
    headers: headers(),
  })
  return res.ok
}

export async function kvList(prefix?: string): Promise<{ name: string }[]> {
  const params = new URLSearchParams()
  if (prefix) params.set('prefix', prefix)

  const res = await fetch(`${baseUrl}/keys?${params}`, {
    headers: headers(),
  })
  if (!res.ok) return []
  const data = await res.json() as { result: { name: string }[] }
  return data.result ?? []
}
