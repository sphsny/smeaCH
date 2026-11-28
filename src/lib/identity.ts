import { shortHash } from './hash'

const TOKEN_KEY = 'smeach.token.v1'

/**
 * A random anonymous token kept only in this browser. It is never displayed —
 * the visible poster ID is a hash of (thread, token), so the same person keeps
 * one ID inside a thread and gets a different one in every other thread.
 */
export function anonToken(): string {
  let t = localStorage.getItem(TOKEN_KEY)
  if (!t) {
    t = crypto.randomUUID()
    localStorage.setItem(TOKEN_KEY, t)
  }
  return t
}

export function posterId(threadId: number, token: string): string {
  return shortHash(`${threadId}:${token}`)
}
