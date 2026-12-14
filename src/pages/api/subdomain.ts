import type { APIRoute } from 'astro'
import { kvGet, kvPut, kvDelete } from '@/lib/cloudflare/kv'
import { createDnsRecord, updateDnsRecord, deleteDnsRecord } from '@/lib/cloudflare/dns'
import { RESERVED_SUBDOMAINS, type SubdomainRecord, type UserRecord } from '@/lib/types'
import { verifySessionToken, getTokenFromCookies } from '@/lib/auth/session'

async function getUser(request: Request) {
  const token = getTokenFromCookies(request.headers.get('cookie'))
  if (!token) return null
  return verifySessionToken(token)
}

function isValidTarget(target: string, recordType: string): boolean {
  if (recordType === 'A') {
    return /^(\d{1,3}\.){3}\d{1,3}$/.test(target) &&
      target.split('.').every(n => Number(n) >= 0 && Number(n) <= 255)
  }
  if (recordType === 'CNAME') {
    return /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)*\.[a-z]{2,}$/i.test(target)
  }
  return false
}

export const POST: APIRoute = async ({ request }) => {
  const user = await getUser(request)
  if (!user) {
    return new Response(JSON.stringify({ error: 'No autenticado' }), { status: 401 })
  }

  const body = await request.json() as {
    target?: string
    recordType?: string
  }

  const { target, recordType } = body

  if (!target || !recordType || !['CNAME', 'A'].includes(recordType)) {
    return new Response(JSON.stringify({ error: 'Parámetros inválidos' }), { status: 400 })
  }

  if (!isValidTarget(target, recordType)) {
    return new Response(JSON.stringify({
      error: recordType === 'A'
        ? 'Dirección IP inválida'
        : 'Hostname inválido. Ejemplo: misite.vercel.app',
    }), { status: 400 })
  }

  const subdomain = user.username.toLowerCase()

  if (RESERVED_SUBDOMAINS.has(subdomain)) {
    return new Response(JSON.stringify({ error: 'Este subdominio está reservado' }), { status: 400 })
  }

  // Check if subdomain already exists (owned by another user)
  const existing = await kvGet<SubdomainRecord>(`sub:${subdomain}`)
  if (existing && existing.githubId !== user.githubId) {
    return new Response(JSON.stringify({ error: 'Este subdominio ya está registrado por otro usuario' }), { status: 409 })
  }

  // Update existing record
  if (existing && existing.githubId === user.githubId) {
    const dnsResult = await updateDnsRecord(
      existing.dnsRecordId,
      subdomain,
      target,
      recordType as 'CNAME' | 'A',
    )
    if (!dnsResult.ok) {
      return new Response(JSON.stringify({ error: dnsResult.error }), { status: 500 })
    }

    const updated: SubdomainRecord = {
      ...existing,
      target,
      recordType: recordType as 'CNAME' | 'A',
    }
    await kvPut(`sub:${subdomain}`, updated)
    return new Response(JSON.stringify({ ok: true, subdomain }))
  }

  // Create new record
  const dnsResult = await createDnsRecord(subdomain, target, recordType as 'CNAME' | 'A')
  if (!dnsResult.ok) {
    return new Response(JSON.stringify({ error: dnsResult.error }), { status: 500 })
  }

  const record: SubdomainRecord = {
    target,
    recordType: recordType as 'CNAME' | 'A',
    dnsRecordId: dnsResult.recordId,
    githubId: user.githubId,
    githubUsername: user.username,
    createdAt: new Date().toISOString(),
    status: 'active',
  }

  await kvPut(`sub:${subdomain}`, record)

  // Link user to subdomain
  const userRecord = await kvGet<UserRecord>(`user:${user.githubId}`)
  if (userRecord) {
    await kvPut(`user:${user.githubId}`, { ...userRecord, subdomain })
  }

  return new Response(JSON.stringify({ ok: true, subdomain }))
}

export const DELETE: APIRoute = async ({ request }) => {
  const user = await getUser(request)
  if (!user) {
    return new Response(JSON.stringify({ error: 'No autenticado' }), { status: 401 })
  }

  const subdomain = user.username.toLowerCase()
  const existing = await kvGet<SubdomainRecord>(`sub:${subdomain}`)

  if (!existing || existing.githubId !== user.githubId) {
    return new Response(JSON.stringify({ error: 'No tienes un subdominio registrado' }), { status: 404 })
  }

  await deleteDnsRecord(existing.dnsRecordId)
  await kvDelete(`sub:${subdomain}`)

  const userRecord = await kvGet<UserRecord>(`user:${user.githubId}`)
  if (userRecord) {
    await kvPut(`user:${user.githubId}`, { ...userRecord, subdomain: null })
  }

  return new Response(JSON.stringify({ ok: true }))
}
