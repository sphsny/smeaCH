/**
 * Category tree.
 *
 * A board lives at a URL path made of its own slugs, e.g. `/cs`, `/cs/cpp`,
 * `/cs/ai/llm`. Panels are a *presentation* grouping used on the home page
 * only — they are not part of the URL, which keeps paths short ( `/cs` rather
 * than `/stem/cs` ) as drawn on the wireframe.
 */

export type Board = {
  /** Full URL path without a leading slash, e.g. "cs/cpp". */
  path: string
  /** Display name, e.g. "C++". */
  title: string
  /** One line shown on the home page / board header. */
  blurb: string
}

export type Panel = {
  id: string
  title: string
  /** Paths of the top-level boards shown inside this panel. */
  boards: string[]
}

export const BOARDS: Board[] = [
  // ── STEM ────────────────────────────────────────────────────────────────
  { path: 'cs', title: 'Computer Science', blurb: 'Everything that compiles, crashes or scales.' },
  { path: 'cs/c', title: 'C', blurb: 'Pointers, segfaults and undefined behaviour.' },
  { path: 'cs/cpp', title: 'C++', blurb: 'Templates, RAII and build times.' },
  { path: 'cs/python', title: 'Python', blurb: 'Scripts, data work and packaging pain.' },
  { path: 'cs/web', title: 'Web', blurb: 'Frontend, backend and the bits between.' },
  { path: 'cs/ai', title: 'AI & ML', blurb: 'Models, training and evaluation.' },
  { path: 'cs/ai/llm', title: 'LLMs', blurb: 'Prompting, finetuning, inference.' },
  { path: 'cs/ai/vision', title: 'Vision', blurb: 'Images, video and perception.' },
  { path: 'cs/theory', title: 'Theory', blurb: 'Complexity, automata, proofs.' },
  { path: 'cs/sysadmin', title: 'Systems', blurb: 'Linux, networking, ops.' },
  { path: 'maths', title: 'Mathematics', blurb: 'Pure, applied and everything cursed.' },
  { path: 'maths/analysis', title: 'Analysis', blurb: 'Limits, measure, functional.' },
  { path: 'maths/stats', title: 'Statistics', blurb: 'Inference, probability, modelling.' },
  { path: 'maths/discrete', title: 'Discrete', blurb: 'Graphs, combinatorics, logic.' },
  { path: 'physics', title: 'Physics', blurb: 'From quantum to cosmology.' },
  { path: 'eng', title: 'Engineering', blurb: 'Mechanical, electrical, civil.' },
  { path: 'bio', title: 'Biology', blurb: 'Cells, genomes, ecosystems.' },
  { path: 'chem', title: 'Chemistry', blurb: 'Reactions, labs and safety sheets.' },

  // ── Campus ──────────────────────────────────────────────────────────────
  { path: 'courses', title: 'Courses', blurb: 'Module-by-module threads.' },
  { path: 'courses/comp3000', title: 'COMP3000', blurb: 'Final year project.' },
  { path: 'courses/comp2001', title: 'COMP2001', blurb: 'Software engineering.' },
  { path: 'courses/math1004', title: 'MATH1004', blurb: 'Linear algebra.' },
  { path: 'exams', title: 'Exams', blurb: 'Revision, past papers, resits.' },
  { path: 'housing', title: 'Housing', blurb: 'Halls, lets and landlords.' },
  { path: 'societies', title: 'Societies', blurb: 'Clubs, events and socials.' },
  { path: 'careers', title: 'Careers', blurb: 'Placements, grad schemes, CVs.' },

  // ── Misc ────────────────────────────────────────────────────────────────
  { path: 'vgame', title: 'Video Games', blurb: 'Playing them, arguing about them.' },
  { path: 'vgame/fps', title: 'FPS', blurb: 'Shooters and aim trainers.' },
  { path: 'vgame/rpg', title: 'RPG', blurb: 'Builds, lore and 200-hour saves.' },
  { path: 'vgame/indie', title: 'Indie', blurb: 'Small teams, strange ideas.' },
  { path: 'discourse', title: 'Discourse', blurb: 'The long arguments board.' },
  { path: 'discourse/tech', title: 'Tech', blurb: 'Industry, tooling, hot takes.' },
  { path: 'discourse/campus', title: 'Campus', blurb: 'University life and policy.' },
  { path: 'discourse/media', title: 'Media', blurb: 'Film, TV, internet culture.' },
  { path: 'music', title: 'Music', blurb: 'Listening, playing, recommending.' },
  { path: 'film', title: 'Film & TV', blurb: 'Watchlists and arguments.' },
  { path: 'food', title: 'Food', blurb: 'Cooking on a student budget.' },

  // ── Life ────────────────────────────────────────────────────────────────
  { path: 'fitness', title: 'Fitness', blurb: 'Lifting, running, recovery.' },
  { path: 'health', title: 'Health', blurb: 'Sleep, stress and seeing a GP.' },
  { path: 'money', title: 'Money', blurb: 'Budgets, loans and part-time work.' },
  { path: 'advice', title: 'Advice', blurb: 'Ask people who have been there.' },

  // ── Creative ────────────────────────────────────────────────────────────
  { path: 'art', title: 'Art', blurb: 'Drawing, painting, critique.' },
  { path: 'writing', title: 'Writing', blurb: 'Prose, poetry and feedback.' },
  { path: 'audio', title: 'Audio', blurb: 'Production, mixing, gear.' },
  { path: 'photo', title: 'Photography', blurb: 'Shots, kit and editing.' },

  // ── Meta ────────────────────────────────────────────────────────────────
  { path: 'announce', title: 'Announcements', blurb: 'Site news.' },
  { path: 'feedback', title: 'Feedback', blurb: 'Tell us what is broken.' },
  { path: 'offtopic', title: 'Off-topic', blurb: 'Everything else.' },
]

export const PANELS: Panel[] = [
  { id: 'stem', title: 'STEM', boards: ['cs', 'maths', 'physics', 'eng', 'bio', 'chem'] },
  { id: 'campus', title: 'Campus', boards: ['courses', 'exams', 'housing', 'societies', 'careers'] },
  { id: 'misc', title: 'Misc', boards: ['vgame', 'discourse', 'music', 'film', 'food'] },
  { id: 'life', title: 'Life', boards: ['fitness', 'health', 'money', 'advice'] },
  { id: 'creative', title: 'Creative', boards: ['art', 'writing', 'audio', 'photo'] },
  { id: 'meta', title: 'Meta', boards: ['announce', 'feedback', 'offtopic'] },
]

const BY_PATH = new Map(BOARDS.map((b) => [b.path, b]))

export function getBoard(path: string): Board | undefined {
  return BY_PATH.get(path)
}

/** Direct children of a board path ("" for top level). */
export function childBoards(path: string): Board[] {
  const depth = path === '' ? 1 : path.split('/').length + 1
  const prefix = path === '' ? '' : path + '/'
  return BOARDS.filter((b) => b.path.startsWith(prefix) && b.path.split('/').length === depth)
}

/** A board and everything nested under it — used so `/cs` shows `/cs/cpp` threads too. */
export function isInSubtree(boardPath: string, root: string): boolean {
  return root === '' || boardPath === root || boardPath.startsWith(root + '/')
}

/** [{path, title}] from the root down to this board, for the breadcrumb. */
export function breadcrumb(path: string): Board[] {
  const parts = path.split('/')
  const out: Board[] = []
  for (let i = 1; i <= parts.length; i++) {
    const b = BY_PATH.get(parts.slice(0, i).join('/'))
    if (b) out.push(b)
  }
  return out
}

/** The nearest ancestor that has siblings worth listing in the sidebar. */
export function sidebarRoot(path: string): string {
  return path.split('/')[0] ?? ''
}
