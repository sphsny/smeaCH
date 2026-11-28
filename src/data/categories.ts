/**
 * Category tree.
 *
 * One kind of thing all the way down: a *board*, addressed by its slugs joined
 * with `/`. The first segment is always a broad category, so a path reads
 * `/stem`, `/stem/cs`, `/stem/cs/cpp`, `/stem/cs/ai/llm` — the home page's
 * headers are these categories, and every one of them is a real page.
 *
 * Categories used to be home-page-only "panels" kept out of the URL to keep
 * paths short; see `upgradeBoardPath` for the rewrite of paths saved then.
 */

export type Board = {
  /** Full URL path without a leading slash, e.g. "stem/cs/cpp". */
  path: string
  /** Display name, e.g. "C++". */
  title: string
  /** One-line description. Kept as content, no longer rendered in the UI. */
  blurb: string
}

export const BOARDS: Board[] = [
  // ── /uni ────────────────────────────────────────────────────────────────
  { path: 'uni', title: 'University', blurb: 'The institution and the people in it.' },
  { path: 'uni/campus', title: 'Campus', blurb: 'Buildings, facilities, what is open.' },
  { path: 'uni/societies', title: 'Societies', blurb: 'Clubs, committees and joining things.' },
  { path: 'uni/news', title: 'News', blurb: 'What the university just did.' },
  { path: 'uni/majors', title: 'Majors', blurb: 'Picking a subject and living with it.' },
  { path: 'uni/social', title: 'Social', blurb: 'Nights out, meetups, people.' },
  { path: 'uni/sports', title: 'Sports', blurb: 'Teams, fixtures and the gym.' },
  { path: 'uni/housing', title: 'Housing', blurb: 'Halls, lets and landlords.' },
  { path: 'uni/events', title: 'Events', blurb: 'What is on and when.' },
  { path: 'uni/info', title: 'Info', blurb: 'Admin, money, careers and how things work.' },

  // ── /plym ───────────────────────────────────────────────────────────────
  { path: 'plym', title: 'Plymouth', blurb: 'The city beyond campus.' },
  { path: 'plym/places', title: 'Places', blurb: 'Where to go, eat and sit down.' },
  { path: 'plym/news', title: 'News', blurb: 'The city, not the campus.' },

  // ── /academia ───────────────────────────────────────────────────────────
  { path: 'academia', title: 'Academia', blurb: 'Subjects, courses and the learning itself.' },
  { path: 'academia/courses', title: 'Courses', blurb: 'Module-by-module threads.' },
  { path: 'academia/courses/psych', title: 'Psychology', blurb: 'Cognition, method, replication.' },
  { path: 'academia/courses/compsci', title: 'Computer Science', blurb: 'Everything that compiles, crashes or scales.' },
  { path: 'academia/courses/maths', title: 'Mathematics', blurb: 'Pure, applied and everything cursed.' },
  { path: 'academia/courses/philo', title: 'Philosophy', blurb: 'Arguments that do not end.' },
  { path: 'academia/courses/bio', title: 'Biology', blurb: 'Cells, genomes, ecosystems.' },
  { path: 'academia/courses/law', title: 'Law', blurb: 'Cases, statutes and reading lists.' },
  { path: 'academia/courses/econ', title: 'Economics', blurb: 'Models, data and arguing about both.' },
  { path: 'academia/humanities', title: 'Humanities', blurb: 'History, languages and literature as study.' },
  { path: 'academia/stem', title: 'STEM', blurb: 'Science and engineering at large.' },
  { path: 'academia/til', title: 'Today I Learned', blurb: 'One thing you did not know this morning.' },
  { path: 'academia/medicine', title: 'Medicine', blurb: 'Clinical study and practice.' },
  { path: 'academia/health', title: 'Health', blurb: 'Sleep, stress and seeing a GP.' },

  // ── /interests ──────────────────────────────────────────────────────────
  { path: 'interests', title: 'Interests', blurb: 'What you do when you are not working.' },
  { path: 'interests/literature', title: 'Literature', blurb: 'Reading for its own sake.' },
  { path: 'interests/vidgames', title: 'Video Games', blurb: 'Playing them, arguing about them.' },
  { path: 'interests/anime', title: 'Anime', blurb: 'Seasonal and otherwise.' },
  { path: 'interests/movies', title: 'Movies', blurb: 'Watchlists and arguments.' },
  { path: 'interests/series', title: 'Series', blurb: 'Television, week by week.' },
  { path: 'interests/hobbies', title: 'Hobbies', blurb: 'Music, food, kit and everything else.' },

  // ── /life ───────────────────────────────────────────────────────────────
  { path: 'life', title: 'Life & General', blurb: 'Everything else, and the people behind it.' },
  { path: 'life/stories', title: 'Stories', blurb: 'Things that happened to you.' },
  { path: 'life/support', title: 'Support', blurb: 'Ask people who have been there.' },
  { path: 'life/connect', title: 'Connect', blurb: 'Find someone to do a thing with.' },

  // ── /creative ───────────────────────────────────────────────────────────
  { path: 'creative', title: 'Creative', blurb: 'Making things and showing them to people.' },
  { path: 'creative/art', title: 'Art', blurb: 'Drawing, painting, photography, critique.' },
  { path: 'creative/writing', title: 'Writing', blurb: 'Prose, poetry and feedback.' },
  { path: 'creative/dev', title: 'Dev', blurb: 'Things you are building.' },
  { path: 'creative/youtube', title: 'YouTube', blurb: 'Channels, editing, uploads.' },
]

const BY_PATH = new Map(BOARDS.map((b) => [b.path, b]))

export function getBoard(path: string): Board | undefined {
  return BY_PATH.get(path)
}

/** The board's own slug: "cpp" of "stem/cs/cpp". What the UI labels it with. */
export function leaf(path: string): string {
  return path.split('/').pop() ?? path
}

/** The broad categories: the top level of the tree, and the home page's headers. */
export function categories(): Board[] {
  return childBoards('')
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

/** The category a board sits in — the sidebar is headed by it. */
export function sidebarRoot(path: string): string {
  return path.split('/')[0] ?? ''
}

/** Where each pre-category top-level slug moved to, when there was no /uni. */
const LEGACY_CATEGORY: Record<string, string> = {
  cs: 'stem', maths: 'stem', physics: 'stem', eng: 'stem', bio: 'stem', chem: 'stem',
  courses: 'campus', exams: 'campus', housing: 'campus', societies: 'campus', careers: 'campus',
  vgame: 'misc', discourse: 'misc', music: 'misc', film: 'misc', food: 'misc',
  fitness: 'life', health: 'life', money: 'life', advice: 'life',
  art: 'creative', writing: 'creative', audio: 'creative', photo: 'creative',
  announce: 'meta', feedback: 'meta', offtopic: 'meta',
}

/**
 * Every board of the previous tree, and the board of this one that took its
 * content. The destinations are deliberately coarse: several old boards fold
 * into one new one, because the new tree is organised by what a thread is
 * about rather than by subject depth.
 */
const MOVED: Record<string, string> = {
  stem: 'academia/stem',
  'stem/cs': 'academia/courses/compsci',
  'stem/cs/c': 'academia/courses/compsci',
  'stem/cs/cpp': 'academia/courses/compsci',
  'stem/cs/python': 'academia/courses/compsci',
  'stem/cs/web': 'creative/dev',
  'stem/cs/ai': 'academia/courses/compsci',
  'stem/cs/ai/llm': 'academia/courses/compsci',
  'stem/cs/ai/vision': 'academia/courses/compsci',
  'stem/cs/theory': 'academia/courses/compsci',
  'stem/cs/sysadmin': 'creative/dev',
  'stem/maths': 'academia/courses/maths',
  'stem/maths/analysis': 'academia/courses/maths',
  'stem/maths/stats': 'academia/courses/maths',
  'stem/maths/discrete': 'academia/courses/maths',
  'stem/physics': 'academia/stem',
  'stem/eng': 'academia/stem',
  'stem/bio': 'academia/courses/bio',
  'stem/chem': 'academia/stem',
  campus: 'uni',
  'campus/courses': 'academia/courses',
  'campus/courses/comp3000': 'academia/courses/compsci',
  'campus/courses/comp2001': 'academia/courses/compsci',
  'campus/courses/math1004': 'academia/courses/maths',
  'campus/exams': 'academia/courses',
  'campus/housing': 'uni/housing',
  'campus/societies': 'uni/societies',
  'campus/careers': 'uni/info',
  misc: 'interests',
  'misc/vgame': 'interests/vidgames',
  'misc/vgame/fps': 'interests/vidgames',
  'misc/vgame/rpg': 'interests/vidgames',
  'misc/vgame/indie': 'interests/vidgames',
  'misc/discourse': 'interests/hobbies',
  'misc/discourse/tech': 'creative/dev',
  'misc/discourse/campus': 'uni/campus',
  'misc/discourse/media': 'interests/series',
  'misc/music': 'interests/hobbies',
  'misc/film': 'interests/movies',
  'misc/food': 'interests/hobbies',
  'life/fitness': 'uni/sports',
  'life/health': 'academia/health',
  'life/money': 'uni/info',
  'life/advice': 'life/support',
  'creative/audio': 'interests/hobbies',
  'creative/photo': 'creative/art',
  meta: 'life',
  'meta/announce': 'uni/news',
  'meta/feedback': 'life/stories',
  'meta/offtopic': 'life/stories',
}

/** Where a thread lands when its board has no successor at all. */
const FALLBACK = 'life/stories'

/**
 * Rewrites a board path saved against an earlier tree, so a thread reappears
 * somewhere real instead of on a board that no longer exists. Handles both
 * earlier shapes: paths with a category segment, and the older ones without.
 */
export function upgradeBoardPath(path: string): string {
  if (BY_PATH.has(path)) return path
  const moved = MOVED[path]
  if (moved) return moved
  // Older still: no category segment. Put the one it had back, then move it —
  // and mind that some boards kept their path, so are absent from MOVED.
  const category = LEGACY_CATEGORY[path.split('/')[0] ?? '']
  const withCategory = category ? `${category}/${path}` : ''
  if (BY_PATH.has(withCategory)) return withCategory
  return MOVED[withCategory] ?? FALLBACK
}
