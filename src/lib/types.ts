export interface SubdomainRecord {
  target: string
  recordType: 'CNAME' | 'A'
  dnsRecordId: string
  githubId: number
  githubUsername: string
  createdAt: string
  status: 'active' | 'suspended' | 'pending'
}

export interface UserRecord {
  subdomain: string
  githubUsername: string
  avatarUrl: string
  createdAt: string
}

export interface AbuseReport {
  subdomain: string
  reason: 'phishing' | 'spam' | 'inappropriate' | 'malware' | 'other'
  details: string
  reporterEmail?: string
  createdAt: string
  status: 'pending' | 'reviewed' | 'actioned'
}

export interface GitHubUser {
  id: number
  login: string
  avatar_url: string
  name: string | null
}

export interface SessionPayload {
  githubId: number
  username: string
  avatarUrl: string
}

export const RESERVED_SUBDOMAINS = new Set([
  'www', 'api', 'mail', 'admin', 'ns1', 'ns2', 'ftp', 'smtp',
  'pop', 'imap', 'blog', 'shop', 'store', 'app', 'dev', 'staging',
  'test', 'status', 'docs', 'help', 'support', 'cdn', 'assets',
  'static', 'media', 'img', 'images', 'dashboard', 'login', 'auth',
  'oauth', 'callback', 'report', 'abuse', 'terms', 'privacy',
  'security', 'mx', 'autoconfig', 'autodiscover', '_dmarc',
])
