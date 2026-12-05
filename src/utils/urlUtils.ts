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
