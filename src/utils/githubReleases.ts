import type { Project } from '../types/portfolio'

export interface GitHubReleaseInfo {
  repo: string
  repoUrl: string
  tag: string
  releaseUrl: string
  publishedAt?: string
  apkUrl?: string
  apkName?: string
  apkSizeMb?: number
  downloadCount?: number
}

export type ReleaseMap = Record<string, GitHubReleaseInfo>

export const RELEASE_REPOS = ['roshzxn/zenith-app', 'roshzxn/study-vault'] as const

const CACHE_KEY = 'roshzen_gh_releases_v1'
const CACHE_TTL_MS = 15 * 60 * 1000 // 15 min TTL (safe against GitHub 60 req/hr limit)
const FETCH_TIMEOUT_MS = 4500

// Verified snapshot (2026-12-30) used for instant first paint & offline/rate-limit fallback
export const FALLBACK_RELEASES: ReleaseMap = {
  'roshzxn/zenith-app': {
    repo: 'roshzxn/zenith-app',
    repoUrl: 'https://github.com/roshzxn/zenith-app',
    tag: 'v2.7.0',
    releaseUrl: 'https://github.com/roshzxn/zenith-app/releases/tag/v2.7.0',
    publishedAt: '2026-12-28T19:00:38Z',
    apkUrl:
      'https://github.com/roshzxn/zenith-app/releases/download/v2.7.0/zenith-v2.7.0-release.apk',
    apkName: 'zenith-v2.7.0-release.apk',
    apkSizeMb: 74.0,
    downloadCount: 5,
  },
  'roshzxn/study-vault': {
    repo: 'roshzxn/study-vault',
    repoUrl: 'https://github.com/roshzxn/study-vault',
    tag: 'v1.3.1',
    releaseUrl: 'https://github.com/roshzxn/study-vault/releases/tag/v1.3.1',
    publishedAt: '2026-12-26T09:27:16Z',
    apkUrl:
      'https://github.com/roshzxn/study-vault/releases/download/v1.3.1/app-release.apk',
    apkName: 'app-release.apk',
    apkSizeMb: 119.4,
    downloadCount: 8,
  },
}

interface ReleaseCachePayload {
  updatedAt: number
  data: ReleaseMap
}

interface GitHubApiAsset {
  name?: string
  size?: number
  download_count?: number
  browser_download_url?: string
}

interface GitHubApiRelease {
  tag_name?: string
  html_url?: string
  published_at?: string
  assets?: GitHubApiAsset[]
}

function pickBestApk(assets: GitHubApiAsset[] = []): GitHubApiAsset | undefined {
  const apks = assets.filter(
    (a) =>
      typeof a.name === 'string' &&
      a.name.toLowerCase().endsWith('.apk') &&
      typeof a.browser_download_url === 'string'
  )
  if (apks.length === 0) return undefined
  return (
    apks.find((a) => /universal|release/i.test(a.name || '')) ||
    apks[0]
  )
}

export function getCachedReleases(): { data: ReleaseMap; isFresh: boolean } {
  if (typeof window === 'undefined') {
    return { data: FALLBACK_RELEASES, isFresh: false }
  }
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return { data: FALLBACK_RELEASES, isFresh: false }
    const parsed = JSON.parse(raw) as ReleaseCachePayload
    if (!parsed || typeof parsed.updatedAt !== 'number' || !parsed.data) {
      return { data: FALLBACK_RELEASES, isFresh: false }
    }
    const merged: ReleaseMap = { ...FALLBACK_RELEASES, ...parsed.data }
    const isFresh = Date.now() - parsed.updatedAt < CACHE_TTL_MS
    return { data: merged, isFresh }
  } catch {
    return { data: FALLBACK_RELEASES, isFresh: false }
  }
}

function saveCachedReleases(data: ReleaseMap): void {
  if (typeof window === 'undefined') return
  try {
    const payload: ReleaseCachePayload = { updatedAt: Date.now(), data }
    localStorage.setItem(CACHE_KEY, JSON.stringify(payload))
  } catch {
    // ignore storage errors
  }
}

async function fetchRepoRelease(repo: string): Promise<GitHubReleaseInfo | null> {
  const controller = new AbortController()
  const timeoutId = window.setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS)
  try {
    const res = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, {
      headers: { Accept: 'application/vnd.github+json' },
      signal: controller.signal,
    })
    if (!res.ok) return null
    const json = (await res.json()) as GitHubApiRelease
    if (!json.tag_name || !json.html_url) return null

    const apk = pickBestApk(json.assets)
    return {
      repo,
      repoUrl: `https://github.com/${repo}`,
      tag: json.tag_name,
      releaseUrl: json.html_url,
      publishedAt: json.published_at,
      apkUrl: apk?.browser_download_url,
      apkName: apk?.name,
      apkSizeMb:
        typeof apk?.size === 'number' && apk.size > 0
          ? Number((apk.size / 1048576).toFixed(1))
          : undefined,
      downloadCount:
        typeof apk?.download_count === 'number' ? apk.download_count : undefined,
    }
  } catch {
    return null
  } finally {
    window.clearTimeout(timeoutId)
  }
}

export async function fetchLatestReleases(force = false): Promise<ReleaseMap> {
  const cached = getCachedReleases()
  if (!force && cached.isFresh) return cached.data

  const results = await Promise.allSettled(
    RELEASE_REPOS.map((repo) => fetchRepoRelease(repo))
  )

  const merged: ReleaseMap = { ...cached.data }
  let updatedAny = false

  results.forEach((result, idx) => {
    if (result.status === 'fulfilled' && result.value) {
      merged[RELEASE_REPOS[idx]] = result.value
      updatedAny = true
    }
  })

  if (updatedAny) {
    saveCachedReleases(merged)
  }
  return merged
}

export function matchReleaseRepoForProject(project: Project): string | null {
  const key = `${project.id || ''} ${project.title || ''} ${project.github || ''}`.toLowerCase()
  if (key.includes('zenith')) return 'roshzxn/zenith-app'
  if (key.includes('study-vault') || key.includes('study vault') || key.includes('study_vault')) {
    return 'roshzxn/study-vault'
  }
  return null
}

const GH_RELEASE_URL_RE = /^https?:\/\/github\.com\/roshzxn\/[^/]+\/releases/i

export function enrichProjectsWithReleases(
  projects: Project[],
  releases: ReleaseMap
): Project[] {
  return projects.map((project) => {
    const repoKey = matchReleaseRepoForProject(project)
    if (!repoKey) return project
    const info = releases[repoKey]
    if (!info) return project

    const shouldReplaceLive = !project.live || GH_RELEASE_URL_RE.test(project.live)
    return {
      ...project,
      github: project.github || info.repoUrl,
      live: shouldReplaceLive ? info.releaseUrl : project.live,
      releaseTag: info.tag,
      apkUrl: info.apkUrl,
      apkSizeMb: info.apkSizeMb,
      releaseDownloads: info.downloadCount,
    }
  })
}
