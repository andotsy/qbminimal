import { useMemo } from 'react'
import { useQueries, type UseQueryResult } from '@tanstack/react-query'
import { qbitClient } from '@/lib/api'
import { torrentsToCheck, trackerIssue, type TrackerIssue } from '@/lib/trackerIssues'
import type { Torrent } from '@/types'

// Stable, so the answers are only gathered again when one of them changes.
// A failed check shows no mark rather than an old one.
const answers = (results: UseQueryResult<TrackerIssue | null>[]) => results.map(result => (result.isError ? null : result.data ?? null))

// The torrents with a tracker problem, each marked with what their trackers' messages say: no
// longer registered, or the tracker is down. Only those qBittorrent marks are asked about, each
// at most once a minute, so a large list doesn't mean a request per torrent. One query per
// torrent: when the set changes, only the torrents new to it are asked about, and the others keep
// their marks. Not under 'torrents', which every torrent action refreshes.
export function useMarkedTorrents(torrents: Torrent[]): Torrent[] {
  const hashes = torrentsToCheck(torrents)
  const key = hashes.join()
  const issues = useQueries({
    queries: hashes.map(hash => ({
      queryKey: ['trackerIssue', hash],
      queryFn: async () => trackerIssue(await qbitClient.getTorrentTrackers(hash)),
      staleTime: 30_000,
      refetchInterval: 60_000,
    })),
    combine: answers,
  })
  return useMemo(() => {
    const found = new Map<string, TrackerIssue>()
    key.split(',').forEach((hash, i) => { if (issues[i]) found.set(hash, issues[i]) })
    if (!found.size) return torrents
    return torrents.map(torrent => (found.has(torrent.hash) ? { ...torrent, tracker_issue: found.get(torrent.hash) } : torrent))
  }, [torrents, issues, key])
}
