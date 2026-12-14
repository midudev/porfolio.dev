import { CLOUDFLARE_API_TOKEN, CLOUDFLARE_ZONE_ID } from 'astro:env/server'

// Secrets are read per request: the Worker's env is only known at runtime
const baseUrl = () => `https://api.cloudflare.com/client/v4/zones/${CLOUDFLARE_ZONE_ID}/dns_records`

function headers() {
  return {
    'Authorization': `Bearer ${CLOUDFLARE_API_TOKEN}`,
    'Content-Type': 'application/json',
  }
}

interface DnsRecordResponse {
  success: boolean
  result: { id: string }
  errors: { message: string }[]
}

export async function createDnsRecord(
  subdomain: string,
  target: string,
  recordType: 'CNAME' | 'A',
): Promise<{ ok: true; recordId: string } | { ok: false; error: string }> {
  const res = await fetch(baseUrl(), {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({
      type: recordType,
      name: `${subdomain}.porfolio.dev`,
      content: target,
      ttl: 1, // automatic
      proxied: false,
    }),
  })

  const data = await res.json() as DnsRecordResponse
  if (!data.success) {
    return { ok: false, error: data.errors?.[0]?.message ?? 'Failed to create DNS record' }
  }
  return { ok: true, recordId: data.result.id }
}

export async function updateDnsRecord(
  recordId: string,
  subdomain: string,
  target: string,
  recordType: 'CNAME' | 'A',
): Promise<{ ok: true } | { ok: false; error: string }> {
  const res = await fetch(`${baseUrl()}/${recordId}`, {
    method: 'PUT',
    headers: headers(),
    body: JSON.stringify({
      type: recordType,
      name: `${subdomain}.porfolio.dev`,
      content: target,
      ttl: 1,
      proxied: false,
    }),
  })

  const data = await res.json() as DnsRecordResponse
  if (!data.success) {
    return { ok: false, error: data.errors?.[0]?.message ?? 'Failed to update DNS record' }
  }
  return { ok: true }
}

export async function deleteDnsRecord(
  recordId: string,
): Promise<boolean> {
  const res = await fetch(`${baseUrl()}/${recordId}`, {
    method: 'DELETE',
    headers: headers(),
  })
  return res.ok
}
