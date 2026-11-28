import type { FormatId } from '../data/formats'

export type Thread = {
  id: number
  boardPath: string
  title: string
  format: FormatId
  /** Up to 5. Stored lowercase, rendered as #Tag chips. */
  tags: string[]
  createdAt: number
  lastReplyAt: number
  replyCount: number
  /** Prototype stand-in for an attachment: draws a generated thumbnail. */
  hasImage: boolean
}

export type Post = {
  /** Global serial — this is the post number shown as >>N. */
  id: number
  threadId: number
  body: string
  /** Anonymous token of the author; the per-thread poster ID is derived from it. */
  token: string
  isOp: boolean
  createdAt: number
}

export type Db = {
  threads: Thread[]
  posts: Post[]
  nextThreadId: number
  nextPostId: number
}

export type Sort = 'hot' | 'recent'
