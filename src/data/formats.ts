/** Predefined thread formats. Users pick exactly one per thread. */
export const FORMATS = [
  { id: 'general', label: 'General', hint: 'No particular shape — the default' },
  { id: 'question', label: 'Question', hint: 'A specific answerable question' },
  { id: 'advice', label: 'Advice', hint: 'Asking people who have been there' },
  { id: 'discussion', label: 'Discussion', hint: 'Open-ended talk' },
  { id: 'rant', label: 'Rant', hint: 'Get it off your chest' },
  { id: 'challenge', label: 'Challenge', hint: 'Try this, prove me wrong, beat it' },
] as const

export type FormatId = (typeof FORMATS)[number]['id']

/** What a thread gets when nobody picks: the unmarked, unfiltered kind. */
export const DEFAULT_FORMAT: FormatId = 'general'

const BY_ID = new Map(FORMATS.map((f) => [f.id, f]))
export const formatLabel = (id: FormatId) => BY_ID.get(id)?.label ?? id

/** Formats that existed before this set, and where each one landed. */
const RETIRED: Record<string, FormatId> = {
  eli5: 'question',
  guide: 'advice',
  showcase: 'general',
  news: 'general',
}

/** Keeps a thread saved under a retired format readable instead of blank. */
export function upgradeFormat(id: string): FormatId {
  if (BY_ID.has(id as FormatId)) return id as FormatId
  return RETIRED[id] ?? DEFAULT_FORMAT
}
