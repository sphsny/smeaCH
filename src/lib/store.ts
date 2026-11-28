import { useSyncExternalStore } from 'react'
import { buildSeed } from '../data/seed'
import { isInSubtree, upgradeBoardPath } from '../data/categories'
import { upgradeFormat, type FormatId } from '../data/formats'
import type { Attachment, Db, Post, Sort, Thread } from './types'
import { hotScore } from './rank'
import { anonToken } from './identity'

/**
 * Prototype persistence layer.
 *
 * Everything lives in localStorage behind this module so that the pages only
 * ever talk to `listThreads` / `getThread` / `createThread` / `addPost`. When a
 * real API arrives, these four functions become fetch calls and nothing above
 * them changes.
 */

const KEY = 'smeach.db.v4'
/**
 * Earlier databases, newest first. v3 used the previous board tree; v2 also
 * addressed boards without their category, e.g. `cs/cpp`. Both had formats
 * that no longer exist.
 */
const LEGACY_KEYS = ['smeach.db.v3', 'smeach.db.v2']

export const TITLE_MAX = 100
export const BODY_MAX = 4000
export const TAGS_MAX = 5

function load(): Db {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw) as Db
    for (const legacyKey of LEGACY_KEYS) {
      const legacy = localStorage.getItem(legacyKey)
      if (legacy) {
        const migrated = migrate(JSON.parse(legacy) as Db)
        save(migrated)
        return migrated
      }
    }
  } catch {
    // Corrupt or unreadable storage — fall through to a fresh seed.
  }
  const seeded = buildSeed()
  save(seeded)
  return seeded
}

/**
 * Carries a thread from an earlier database onto a board and a format that
 * still exist, rather than leaving it somewhere unreachable.
 */
function migrate(d: Db): Db {
  return {
    ...d,
    threads: d.threads.map((t) => ({
      ...t,
      boardPath: upgradeBoardPath(t.boardPath),
      format: upgradeFormat(t.format),
    })),
  }
}

let saveFailed = false

function save(db: Db) {
  try {
    localStorage.setItem(KEY, JSON.stringify(db))
    saveFailed = false
  } catch {
    // Quota or private mode. The session still works in memory, but the user
    // deserves to know their post will not survive a reload — images are large
    // enough that this is a realistic outcome, not a theoretical one.
    saveFailed = true
  }
}

/** True once a write to localStorage has failed; surfaced in the footer. */
export function persistFailed(): boolean {
  return saveFailed
}

let db: Db = load()
const listeners = new Set<() => void>()

function commit(next: Db) {
  db = next
  save(db)
  listeners.forEach((l) => l())
}

function subscribe(l: () => void) {
  listeners.add(l)
  return () => void listeners.delete(l)
}

const getSnapshot = () => db

/** Re-renders the caller whenever the database changes. */
export function useDb(): Db {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

export function resetDb() {
  commit(buildSeed())
}

// ── Queries ───────────────────────────────────────────────────────────────

export type ThreadQuery = {
  /** "" means the whole site. Includes every nested board below it. */
  board?: string
  formats?: FormatId[]
  tags?: string[]
  sort?: Sort
  limit?: number
}

export function listThreads(d: Db, q: ThreadQuery = {}): Thread[] {
  const { board = '', formats = [], tags = [], sort = 'hot', limit } = q
  let out = d.threads.filter((t) => isInSubtree(t.boardPath, board))
  if (formats.length) out = out.filter((t) => formats.includes(t.format))
  if (tags.length) out = out.filter((t) => tags.every((tag) => t.tags.includes(tag)))
  out =
    sort === 'recent'
      ? [...out].sort((a, b) => b.lastReplyAt - a.lastReplyAt)
      : [...out].sort((a, b) => hotScore(b) - hotScore(a))
  return limit ? out.slice(0, limit) : out
}

/** Tags used inside a board subtree, most used first. */
export function tagsInBoard(d: Db, board: string, limit = 18): { tag: string; count: number }[] {
  const counts = new Map<string, number>()
  for (const t of d.threads) {
    if (!isInSubtree(t.boardPath, board)) continue
    for (const tag of t.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1)
  }
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
    .slice(0, limit)
}

export function threadCount(d: Db, board: string): number {
  return d.threads.reduce((n, t) => n + (isInSubtree(t.boardPath, board) ? 1 : 0), 0)
}

export function getThread(d: Db, id: number): { thread: Thread; posts: Post[] } | null {
  const thread = d.threads.find((t) => t.id === id)
  if (!thread) return null
  const posts = d.posts.filter((p) => p.threadId === id).sort((a, b) => a.id - b.id)
  return { thread, posts }
}

/** The first post of a thread, used for the card preview. */
export function opPost(d: Db, threadId: number): Post | undefined {
  return d.posts.find((p) => p.threadId === threadId && p.isOp)
}

// ── Mutations ─────────────────────────────────────────────────────────────

export type NewThread = {
  boardPath: string
  title: string
  format: FormatId
  tags: string[]
  body: string
  image?: Attachment | null
}

export function validateThread(input: NewThread): string | null {
  if (!input.title.trim()) return 'A title is required.'
  if (input.title.length > TITLE_MAX) return `Title must be ${TITLE_MAX} characters or fewer.`
  if (!input.body.trim()) return 'A body is required.'
  if (input.body.length > BODY_MAX) return `Body must be ${BODY_MAX} characters or fewer.`
  if (input.tags.length > TAGS_MAX) return `At most ${TAGS_MAX} tags.`
  return null
}

export function createThread(input: NewThread): number {
  const err = validateThread(input)
  if (err) throw new Error(err)
  const now = Date.now()
  const id = db.nextThreadId
  const thread: Thread = {
    id,
    boardPath: input.boardPath,
    title: input.title.trim(),
    format: input.format,
    tags: normaliseTags(input.tags),
    createdAt: now,
    lastReplyAt: now,
    replyCount: 0,
    hasImage: Boolean(input.image),
    ...(input.image ? { image: input.image } : {}),
  }
  const post: Post = {
    id: db.nextPostId,
    threadId: id,
    body: input.body.trim(),
    token: anonToken(),
    isOp: true,
    createdAt: now,
  }
  commit({
    threads: [...db.threads, thread],
    posts: [...db.posts, post],
    nextThreadId: id + 1,
    nextPostId: db.nextPostId + 1,
  })
  return id
}

export function addPost(threadId: number, body: string): number {
  if (!body.trim()) throw new Error('A reply cannot be empty.')
  if (body.length > BODY_MAX) throw new Error(`Reply must be ${BODY_MAX} characters or fewer.`)
  const thread = db.threads.find((t) => t.id === threadId)
  if (!thread) throw new Error('Thread not found.')
  const now = Date.now()
  const token = anonToken()
  const op = db.posts.find((p) => p.threadId === threadId && p.isOp)
  const post: Post = {
    id: db.nextPostId,
    threadId,
    body: body.trim(),
    token,
    isOp: op?.token === token,
    createdAt: now,
  }
  commit({
    ...db,
    posts: [...db.posts, post],
    threads: db.threads.map((t) =>
      t.id === threadId ? { ...t, replyCount: t.replyCount + 1, lastReplyAt: now } : t,
    ),
    nextPostId: db.nextPostId + 1,
  })
  return post.id
}

export function normaliseTags(raw: string[]): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const t of raw) {
    const clean = t.trim().toLowerCase().replace(/^#/, '').replace(/\s+/g, '-')
    if (clean && !seen.has(clean)) {
      seen.add(clean)
      out.push(clean)
    }
    if (out.length === TAGS_MAX) break
  }
  return out
}

export function parseTagInput(value: string): string[] {
  return normaliseTags(value.split(/[,\s]+/))
}
