import type { Torrent } from '@/types'
import { parseTags } from './torrentFilters'
import { categoryLimitForm, incompleteFolder, type CategoryExtras } from './categoryOptions'
import { parseShareLimits } from './shareLimits'
import type { TorrentCategory } from '@/types'

// qBittorrent can't rename a category or a tag, so a new one takes the torrents of the old one,
// which is then deleted. The category keeps its save path and other settings.
export interface LabelClient {
  createCategory: (category: string, savePath: string, extras?: CategoryExtras) => Promise<unknown>
  setCategory: (hashes: string[], category: string) => Promise<unknown>
  removeCategories: (categories: string[]) => Promise<unknown>
  createTags: (tags: string[]) => Promise<unknown>
  addTags: (hashes: string[], tags: string[]) => Promise<unknown>
  removeTags: (hashes: string[], tags: string[]) => Promise<unknown>
  deleteTags: (tags: string[]) => Promise<unknown>
}

// Its subcategories move along, with their own settings: deleting the old category deletes them
// too, and their torrents would be left with none.
export async function renameCategory(client: LabelClient, torrents: readonly Torrent[], from: string, to: string, savePath: string, extras?: CategoryExtras, categories: Record<string, TorrentCategory> = {}) {
  const renamed = (name: string) => (name === from ? to : name.startsWith(`${from}/`) ? to + name.slice(from.length) : null)
  await client.createCategory(to, savePath, extras)
  for (const [name, category] of Object.entries(categories)) {
    if (name === from || !renamed(name)) continue
    const limits = category.ratio_limit !== undefined ? parseShareLimits(categoryLimitForm(category)) ?? undefined : undefined
    await client.createCategory(renamed(name)!, category.savePath ?? '', { ...incompleteFolder(category), limits })
  }
  const moves = new Map<string, string[]>()
  for (const torrent of torrents) {
    const next = renamed(torrent.category ?? '')
    if (next) moves.set(next, [...(moves.get(next) ?? []), torrent.hash])
  }
  for (const [name, hashes] of moves) await client.setCategory(hashes, name)
  await client.removeCategories([from])
}

export async function renameTag(client: LabelClient, torrents: readonly Torrent[], from: string, to: string) {
  await client.createTags([to])
  const hashes = torrents.filter(torrent => parseTags(torrent.tags).includes(from)).map(torrent => torrent.hash)
  if (hashes.length) {
    await client.addTags(hashes, [to])
    await client.removeTags(hashes, [from])
  }
  await client.deleteTags([from])
}
