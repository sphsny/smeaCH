/** Predefined thread formats. Users pick exactly one per thread. */
export const FORMATS = [
  { id: 'eli5', label: 'ELI5', hint: 'Explain it simply' },
  { id: 'question', label: 'Question', hint: 'A specific answerable question' },
  { id: 'advice', label: 'Advice', hint: 'Asking people who have been there' },
  { id: 'discussion', label: 'Discussion', hint: 'Open-ended talk' },
  { id: 'guide', label: 'Guide', hint: 'Write-up others can follow' },
  { id: 'showcase', label: 'Showcase', hint: 'Something you made' },
  { id: 'news', label: 'News', hint: 'Something that happened' },
  { id: 'rant', label: 'Rant', hint: 'Get it off your chest' },
] as const

export type FormatId = (typeof FORMATS)[number]['id']

const BY_ID = new Map(FORMATS.map((f) => [f.id, f]))
export const formatLabel = (id: FormatId) => BY_ID.get(id)?.label ?? id
