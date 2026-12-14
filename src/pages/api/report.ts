import type { APIRoute } from 'astro'
import { kvPut } from '@/lib/cloudflare/kv'
import type { AbuseReport } from '@/lib/types'

export const POST: APIRoute = async ({ request }) => {
  const body = await request.json() as {
    subdomain?: string
    reason?: string
    details?: string
    reporterEmail?: string
  }

  const { subdomain, reason, details, reporterEmail } = body

  if (!subdomain || !reason || !details) {
    return new Response(JSON.stringify({ error: 'Faltan campos requeridos' }), { status: 400 })
  }

  const validReasons = ['phishing', 'spam', 'inappropriate', 'malware', 'other']
  if (!validReasons.includes(reason)) {
    return new Response(JSON.stringify({ error: 'Razón inválida' }), { status: 400 })
  }

  if (reporterEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reporterEmail)) {
    return new Response(JSON.stringify({ error: 'Email inválido' }), { status: 400 })
  }

  const id = crypto.randomUUID()
  const report: AbuseReport = {
    subdomain: subdomain.toLowerCase().trim(),
    reason: reason as AbuseReport['reason'],
    details: details.slice(0, 2000),
    reporterEmail: reporterEmail || undefined,
    createdAt: new Date().toISOString(),
    status: 'pending',
  }

  await kvPut(`report:${id}`, report)

  return new Response(JSON.stringify({ ok: true }))
}
