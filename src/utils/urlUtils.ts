const SAFE_URL_PROTOCOLS = new Set(['http:', 'https:', 'mailto:'])

export interface SanitizeUrlOptions {
  allowRelative?: boolean
}

/**
 * Validates that a URL uses an explicit safe protocol (http, https, mailto)
 * or an allowed same-origin relative path, preventing javascript:/data: XSS.
 */
export function sanitizeSafeUrl(
  rawUrl?: string | null,
  options: SanitizeUrlOptions = {}
): string {
  if (typeof rawUrl !== 'string') return ''
  const trimmed = rawUrl.trim()
  if (!trimmed) return ''

  if (options.allowRelative && trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed
  }

  try {
    const parsed = new URL(trimmed)
    return SAFE_URL_PROTOCOLS.has(parsed.protocol) ? parsed.toString() : ''
  } catch {
    return ''
  }
}

const PRIVATE_LAN_HOST_PATTERN =
  /^(localhost|127\.0\.0\.1|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3}|[a-z0-9-]+\.local)$/i

export interface ResolvedApiConfig {
  apiUrl: string
  shouldSkip: boolean
}

/**
 * Resolves the backend API base URL for localhost, LAN mobile testing, and production.
 * When accessed from a phone on local Wi-Fi (e.g. 192.168.1.98), rewrites default
 * localhost:3001 URLs to target the dev host's LAN IP automatically.
 */
export function resolveApiBaseUrl(configuredUrl?: string): ResolvedApiConfig {
  const rawUrl = (configuredUrl || 'http://localhost:3001').trim().replace(/\/+$/, '')
  const isLocalhostApi = rawUrl.includes('localhost') || rawUrl.includes('127.0.0.1')

  if (typeof window === 'undefined') {
    return { apiUrl: rawUrl, shouldSkip: false }
  }

  const host = window.location.hostname
  const isLoopbackHost = host === 'localhost' || host === '127.0.0.1'
  const isLanHost = !isLoopbackHost && PRIVATE_LAN_HOST_PATTERN.test(host)

  if (isLanHost && isLocalhostApi) {
    try {
      const parsed = new URL(rawUrl)
      const port = parsed.port || '3001'
      return { apiUrl: `${parsed.protocol}//${host}:${port}`, shouldSkip: false }
    } catch {
      return { apiUrl: `http://${host}:3001`, shouldSkip: false }
    }
  }

  const isRemoteClient = !isLoopbackHost && !isLanHost
  return {
    apiUrl: rawUrl,
    shouldSkip: isRemoteClient && isLocalhostApi,
  }
}
