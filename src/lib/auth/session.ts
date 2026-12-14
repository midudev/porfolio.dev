import { SignJWT, jwtVerify } from 'jose'
import { JWT_SECRET } from 'astro:env/server'
import type { SessionPayload } from '../types'

const COOKIE_NAME = 'session'
const MAX_AGE = 60 * 60 * 24 * 30 // 30 days

function getSecret() {
  // Never sign or verify sessions with an empty key
  if (!JWT_SECRET) throw new Error('JWT_SECRET is not set')
  return new TextEncoder().encode(JWT_SECRET)
}

export async function createSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT(payload as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('30d')
    .sign(getSecret())
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret())
    return payload as unknown as SessionPayload
  } catch {
    return null
  }
}

export function getSessionCookie(token: string): string {
  return `${COOKIE_NAME}=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${MAX_AGE}`
}

export function clearSessionCookie(): string {
  return `${COOKIE_NAME}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`
}

export function getTokenFromCookies(cookieHeader: string | null): string | null {
  if (!cookieHeader) return null
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${COOKIE_NAME}=([^;]*)`))
  return match?.[1] ?? null
}
