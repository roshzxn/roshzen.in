import { useEffect, useState } from 'react'
import {
  fetchLatestReleases,
  getCachedReleases,
  type ReleaseMap,
} from '../utils/githubReleases'

export function useGitHubReleases() {
  const [releases, setReleases] = useState<ReleaseMap>(() => getCachedReleases().data)

  useEffect(() => {
    let active = true
    fetchLatestReleases().then((latest) => {
      if (active) setReleases(latest)
    })
    return () => {
      active = false
    }
  }, [])

  return releases
}
