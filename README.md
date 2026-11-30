# SmeaCH

**An anonymous, text-only message board for students of Plymouth, inspired by 2ch.**

> Hackathon project · Status: 🚧 skeleton / MVP

---

## Vision

University life produces a lot of questions nobody wants to ask with their name attached:
- "Is COMP3000 actually hard or am I just behind?"
- "Which landlord on X street should I avoid?"

SmeaCH is a **single, anonymous, campus-specific board** where students can ask, vent, share opinions and find each other's knowledge, organised by subject and by everyday uni life. It is deliberately simple: text only, no accounts, no likes and no follower counts. Threads rise because people are **talking in them right now**.

### Principles
- **Anonymous by default.** No sign-up. Post as "Anonymous".
- **Text first.** A thread may carry one image; there are no feeds and no algorithmic profiles. Just threads and replies.
- **Local.** Boards for your modules, your halls, your city and your gym.
- **Engagement, not popularity.** Ranking comes from replies, especially recent ones, never from likes.
- **Works everywhere.** Fast and readable on a phone between lectures, comfortable on a desktop.

---

## How it works

```
Home → Category → Board → Thread → Posts
       /humanities/ → /philo/ → "Is Heidegger worth it before Sartre?" → Reply.4821, Reply.4822
```

- **Categories** group related **boards** (e.g. `/stem/` contains `/compsci/`, `/maths/` …).
- **Boards** contain **threads**, which users create with a title, an opening post, a **format** and optional **tags**.
       -**Formats**: General (the default), Question, Advice, Discussion, Rant, Challenge
       -**Tags**: e.g. #sartre #heidegger
- **Threads** contain **posts**, shown in chronological order.
- **Home and board pages** show **hot** threads (most recent replies) and **recently active** threads.

### Example thread

```
/humanities/philo/
[question] Is Heidegger worth reading before Sartre?   #Continental #1stYear
```

Each thread has one **type**: `[question]` `[opinion]` `[discussion]` `[help]` `[news]` `[general]`. It can also carry a few free **#hashtags**, such as `#COMP3000`, `#1stYear` or `#Continental`.

### Posts and replies (2ch-style)
- Every post has a **number** that is unique across the site: `No.4821`.
- Write `>>4821` in a reply to link to that post. Click a post's number to quote it into your reply.
- Each poster gets a short **ID** that stays the same within one thread, so you can follow who's who in a conversation, but it changes in every other thread.
- A line starting with `>` is shown as a quote (greentext).

## Boards (initial set)

| Category | Boards |
|---|---|
| **STEM** `/stem/` | `/compsci/` `/maths/` `/physics/` `/chem/` `/bio/` `/eng/` |
| **Humanities** `/humanities/` | `/philo/` `/lit/` `/hist/` `/lang/` `/arts/` |
| **Social Sciences** `/social/` | `/psych/` `/econ/` `/pol/` `/law/` |
| **Study** `/study/` | `/help/` `/exams/` `/careers/` `/postgrad/` |
| **Uni Life** `/life/` | `/fresh/` `/halls/` `/socs/` `/events/` `/intl/` `/money/` |
| **{{CITY}}** `/city/` | `/news/` `/food/` `/night/` `/transport/` |
| **Fitness & Wellbeing** `/fit/` | `/gym/` `/run/` `/sports/` `/wellbeing/` |
| **Off-topic** `/off/` | `/opinion/` `/ask/` `/random/` `/meta/` |

Boards are defined in a single config file (see *Project structure*), so they're easy to change.

---

### Posting model

- **Anonymous poster IDs.** A random token is generated once per browser and
  kept in `localStorage`. The visible ID is an 8-character hash of
  *(thread, token)*, so one person keeps a single ID inside a thread and gets a
  different one in every other thread. The thread's author is badged **OP**.
- **Post numbers are a global serial.** Every post gets the next number site
  wide, and that number is what `>>N` refers to.
- **Post rendering.** Text is escaped (React does this), a line starting with
  `>` renders as greentext, and `>>N` becomes a link to that post. Clicking any
  `No.N` drops `>>N` into the reply box.
- **Limits.** Title ≤ 100 characters, body ≤ 4000, at most 5 tags.

### Ranking

`hot` is computed in `src/lib/rank.ts`:

```
hot = 1.5 × log10(replies + 1) + lastReplyAt_seconds / 45000
```

Reply volume is logarithmic so a runaway thread cannot pin itself to the top
forever; recency of the *last* reply is linear, so a slow thread that just woke
up still climbs. `recent` is a plain sort by last reply.

Other sorts: **new** (newest threads) and **active** (most recent reply).

## Getting started

Needs Node **20.19+ or 22.12+** (Vite 7). On Windows with nvm-windows:
`nvm install 22.12.0` then `nvm use 22.12.0`.

```bash
npm install
```

```bash
npm run dev
```

Then open <http://localhost:5190>.

Other commands:

```bash
npm run build
```

```bash
npm run preview
```

```bash
npm run typecheck
```

## Project structure

```text
smeach/
├── index.html
├── public/
│   ├── _redirects          SPA fallback for static hosts
│   ├── logo.png            the gull-and-moon mark, under the wordmark
│   └── favicon.png         the same mark, squared, as the tab icon
├── src/
│   ├── main.tsx            entry point, router provider
│   ├── App.tsx             routes — one catch-all parses arbitrarily deep paths
│   ├── styles.css          all styling: tokens, mobile-first, dark mode
│   ├── data/
│   │   ├── categories.ts   the board tree: categories, boards, sub-boards
│   │   ├── formats.ts      the six predefined thread formats
│   │   └── seed.ts         37 demo threads with replies
│   ├── lib/
│   │   ├── types.ts        Thread, Post, Db
│   │   ├── store.ts        queries + mutations, persisted to localStorage
│   │   ├── rank.ts         hot score and relative times
│   │   ├── identity.ts     anonymous token and per-thread poster IDs
│   │   ├── hash.ts         FNV-1a
│   │   ├── theme.ts        light/dark/system, resolved to a data attribute
│   │   ├── images.ts       upload: decode, downscale, re-encode to a data URL
│   │   └── thumb.ts        generated placeholder thumbnails (seeded threads)
│   ├── components/
│   │   ├── Layout.tsx      [ board list ] bar, footer, demo reset
│   │   ├── BoardHeader.tsx banner, /board/ - Title, breadcrumb
│   │   ├── BoardOptions.tsx nearby boards, format/tag filters, sort
│   │   ├── ThreadCard.tsx  one catalog tile
│   │   ├── PostBody.tsx    greentext and >>N rendering
│   │   └── NewThreadForm.tsx  the post-form table
│   └── pages/
│       ├── Home.tsx
│       ├── Board.tsx
│       └── Thread.tsx
└── .claude/launch.json
```

## What is a prototype here

- **No server and no database.** Everything lives in `localStorage` behind
  `src/lib/store.ts`. The pages only call `listThreads`, `getThread`,
  `createThread` and `addPost` — when a real API arrives those four functions
  become `fetch` calls and nothing above them changes. "reset demo data" in the
  footer restores the seed.
- **Images are stored in the browser.** Uploads are real, but with no server to
  put them on, `src/lib/images.ts` downscales each one to 1280px on its longest
  edge and re-encodes it (WebP, or JPEG where WebP is unavailable) until the
  data URL fits a ~450KB budget, then keeps it in `localStorage` with the
  thread. Animation is dropped, so a GIF becomes its first frame. Seeded demo
  threads have no file behind them and still draw the generated SVG gradient
  from `src/lib/thumb.ts`. If `localStorage` fills up, the footer says so.
- **No accounts, moderation, reporting, search or rate limiting.** Anonymity is
  the only identity model implemented, and there is deliberately **no student
  verification** — no email check, no `@plymouth.ac.uk` gate, no trusted badge.
- **Images are only on the opening post.** Replies are text.
- Because posts are per-browser, two people do not see each other's threads.

## Design log

**2026-11-28 — initial prototype.**

Built from the wireframes rather than from the earlier written brief, which the
wireframes supersede. Decisions worth recording:

- *Front-end only.* The brief specified Netlify Functions and Netlify
  Postgres. For a prototype whose purpose is to judge layout and interaction,
  a provisioned database is friction without payoff, so persistence is
  `localStorage` behind a four-function module that a real API can replace.
- *Panels are presentation, not URL structure.* ~~The home page's six panels
  group boards visually but do not appear in paths.~~ **Superseded** — see
  *categories are part of the path* below. One catch-all route parses
  arbitrarily deep paths; a trailing `/t/<id>` means a thread.
- *Boards include their descendants.* `/stem/cs` lists threads from
  `/stem/cs/cpp` and `/stem/cs/ai/llm` too, otherwise parent boards look
  empty — and this is what makes a category page work at all.
- *Tags are derived, not configured.* The sidebar lists the tags actually used
  on threads in that board's subtree, ordered by frequency, so the filter list
  can never drift from the content.
- *Filter state in the URL* so views are linkable and survive reloads.
- *One stylesheet, no UI library.* Mobile-first with two breakpoints (560px,
  900px); the sidebar collapses to a toggle below 900px. ~~Dark mode via
  `prefers-color-scheme`.~~ **Superseded** — see *the look* below.

**2026-11-28 — second pass.**

- *Centred wordmark.* The masthead is a three-column grid (`1fr auto 1fr`) with
  an empty cell mirroring the back-link, so the wordmark sits in the true
  centre on every page rather than drifting with the link's width.
- *Thread view is one centred column.* The path bar, opening post, posts and
  reply box share a single 860px measure centred in the page.
- *Board descriptions removed.* The one-line blurb under a board's breadcrumb
  and in the sidebar is gone; the text stays in `categories.ts` as content but
  nothing renders it.
- *Real uploads.* The "attach an image" checkbox that generated a placeholder
  is now a file picker that stores the actual image (see *What is a prototype
  here*). Cards show it at its own aspect ratio, capped at 300px tall; the
  thread page caps it at 420px and expands it on click, because browsers block
  top-level navigation to a `data:` URL so opening it in a tab is not an option.
- *Cards are sized by their content.* A one-line post makes a small card. CSS
  alone cannot then close the vertical gaps — `grid-template-rows: masonry` is
  not shipped widely enough — so `useMasonry` measures each card and gives it a
  row span over a 4px row track. It is progressive: without the hook's class
  the grid is a plain one with content-height cards, gaps and all.
- *No verification system.* Not built, on purpose; see the prototype notes.

**2026-11-28 — categories are part of the path.**

The home page's six headings were presentation-only groupings; they are now the
top level of the tree, which reverses the earlier decision above.

- *One kind of thing all the way down.* The `Panel` type is gone. A category is
  simply a board with no parent, so `childBoards('')` is the home page's list of
  headings and nothing can drift between a panel and the boards it claims.
  Paths gained a segment: `/cs/cpp` is now `/stem/cs/cpp`.
- *Every heading is a page.* `/STEM` is a link to `/stem`, which lists every
  thread nested under it and carries the usual sidebar, filters and sort. The
  breadcrumb at the top left is what tells you where you are: `/stem`, then
  `/stem/cs`, then `/stem/cs/cpp`.
- *Lowercase path, uppercase label.* The heading is set uppercase in CSS, so it
  reads as `/STEM` while the address stays the lowercase `/stem` you can type.
- *Home still shows three levels.* The category is the heading, its boards are
  the rows, and their sub-boards trail underneath as before. Rows label
  themselves with their own slug (`/cs`), not the full path, since the heading
  already says which category they are in.
- *Saved threads are migrated, not orphaned.* Bumping the storage key to
  `smeach.db.v3` alone would have left anything posted against `cs/cpp` on a
  board that no longer exists, so `load()` reads a v2 database once and runs
  every `boardPath` through `upgradeBoardPath`.

**2026-11-28 — the mark.**

- *Page order is name, logo, then the page.* The logo sits in a band directly
  under the masthead rather than inside it: the sticky header stays one line
  tall and the mark scrolls away, instead of a tall bar following you down
  every thread.
- *The **ch** carries the accent*, not the s — a `<span>` replaces the old
  `::first-letter` rule. The wordmark went from 22px to 32px, 40px above 900px.
- *The source art is trimmed, not padded.* It arrived 1000×1000 with the
  drawing occupying 836×641 of it, so `logo.png` is cropped to the artwork and
  sized by height in CSS; `favicon.png` is the same mark squared to 128px. Its
  background was already transparent, so it sits on both themes unchanged.

**2026-11-28 — the tree and the formats, rewritten.**

The board tree and the format list were both replaced outright.

- *Six categories:* `/uni`, `/plym`, `/academia`, `/interests`, `/life`,
  `/creative` — 43 boards in total, three deep under `/academia/courses`.
- *Six formats:* General, Question, Advice, Discussion, Rant, Challenge.
  General is `DEFAULT_FORMAT`, what the compose form opens on and what a thread
  gets when nobody picks a shape.
- *Two slugs differ from the names as written.* `/life` carries the title
  *Life & General* — `&` in a path segment is legal but reads as a query
  separator and survives copy-paste badly. `/academia/til` carries *Today I
  Learned*, since the heading renders the slug. Both are one-line changes.
- *`/academia/courses` was given seven subjects.* Psychology, Computer Science,
  Mathematics and Philosophy were named; Biology, Law and Economics fill out
  the "etc." and are guesses worth pruning.
- *No meta board.* The new tree has nowhere for site feedback or off-topic, so
  the one demo thread about the site itself now sits in `/life/stories`.
- *Content was moved, not dropped.* All 37 demo threads were remapped by hand —
  several old boards fold into one new one, so `/stem/cs/*` is now
  `/academia/courses/compsci` and the web and sysadmin threads went to
  `/creative/dev`. Retired formats map on: ELI5 → Question, Guide → Advice,
  Showcase and News → General. Two threads that were really challenges (the
  game jam, the 100-day writing streak) now carry Challenge, so no filter is
  dead on arrival.
- *Both earlier databases migrate.* `smeach.db.v4` is the current key; `load()`
  falls back through v3 and v2, running every `boardPath` through
  `upgradeBoardPath` and every `format` through `upgradeFormat`. Boards that
  kept their path are absent from the move table, so the lookup checks the live
  tree before falling back — otherwise a v2 thread on `art` would have been
  swept into the fallback board instead of `/creative/art`.
- *Most boards start empty.* 37 demo threads across 43 boards means a lot of
  zeroes on the home page. That is the seed being thin, not the tree misbehaving.

**2026-11-28 — the look.**

- *Square corners.* `--radius` is `0px` and every hardcoded corner in the
  stylesheet now reads from a token, so nothing rounds. Pills — chips, format
  filters, the sort switch — are a second token, `--pill`, also `0px`: either
  can be rounded again on its own by editing one line.
- *Nothing moves under the pointer.* Cards used to lift 2px on hover, which
  made the whole grid twitch as the pointer crossed it. Hover now changes
  colour only, and `transition` no longer mentions `transform`.
- *Blue, not orange.* `--accent` is `#1b55cc` on light and `#6fa6ff` on dark.
  The **s** of *smeach* follows it for free: it was already
  `.wordmark::first-letter { color: var(--accent) }`.
- *`--on-accent`, so blue stays legible.* White on the light-mode blue is fine,
  but white on the dark-mode blue is not — anything drawn on an accent fill
  (primary buttons, the OP badge, selected chips, the sort switch) now takes
  `--on-accent`, which is white on light and near-black on dark.
- *A real theme switch.* Three states — system, light, dark — cycled by the
  button in the masthead's right cell, which is also what balances the centred
  wordmark. `prefers-color-scheme` is gone from the stylesheet: the preference
  is resolved to `data-theme="light" | "dark"` on `<html>`, by a small inline
  script in `index.html` before first paint (so no flash of the wrong palette)
  and by `src/lib/theme.ts` thereafter. While on *system* it tracks the OS
  live via `matchMedia`.

**2026-11-29 — the imageboard look.**

The whole front end was restyled as a classic imageboard. No features
or data changed; `store.ts` and everything under `data/` are untouched.

- *Palette and texture.* Light was a periwinkle `#EEF2FF` page fading down from
  a darker band at the top, faint 1px scanlines over it (`--scan`; set it to
  `transparent` to drop them), red tahoma titles, `#98E` label cells,
  `#D6DAF0` reply boxes. Dark is the "Tomorrow" palette. The theme switch is
  unchanged.
- *Board list, not masthead.* A sticky `[ smeach ] [ uni / plym / … ]` bar
  replaces the centred wordmark. Sticky rather than fixed, so it never covers
  the page; on a phone it stays one line and scrolls sideways.
- *Banner, title, breadcrumb.* Every board and thread page opens with the
  logo, `/compsci/ - Computer Science` and a `home / academia / courses /
  compsci` breadcrumb. The home page's logo is 1.5× the board pages'
  (222px → 294px tall from 900px up).
- *Home is two boxes:* a three-column board directory (two on tablets, one on
  phones) with thread counts, and the active threads as a catalog.
- *Boards are catalogs.* Fixed-width 196px tiles, centred, text centred:
  thumbnail, `R: n / 2h ago`, format, subject in bold running into the
  excerpt, tags. Two fluid columns below 560px. Masonry is gone (`masonry.ts`
  deleted): tiles in a row stretch to the tallest, which reads as even rows.
- *The sidebar became option rows.* Boards, Format, Tags and Sort by are
  labelled lines of bracketed text above the catalog, so there is no drawer
  on mobile. Sort is a `<select>`. `Sidebar.tsx` was replaced by
  `BoardOptions.tsx`.
- *Post forms are tables* with label cells, behind `[Start a New Thread]`.
  The thread page has the reply form at the top under a "Posting mode:
  Reply" bar, as imageboards do; clicking a `No.` still quotes into it.
- *Posts read like an imageboard.* The OP sits on the page with its image
  floated left (click to expand in place); replies are inline-block boxes
  with right and bottom borders. The intro line is `[Format] Subject
  Anonymous ID: … (OP) 29/11/26 (Sun) 14:03 No.1001`, with the absolute date
  from `boardDate()` and the relative time kept as its tooltip.

**2026-11-30 — palettes.**

- *Ocean is the default palette:* sea-foam page, deep-teal titles and label
  cells, navy "smea", coral for urgent things (the posting-mode bar, OP badge,
  `>>N` links, hover). Its dark variant is deep-sea navy with cyan links.
- *Earlier palettes are kept for comparison.* A dropdown in the top bar, next
  to the theme switch, picks Ocean or Cream (the 2026-11-30 warm parchment).
  Each has a light and a dark variant; Cream's dark is "Tomorrow". The
  original periwinkle palette has been removed. It is applied as
  `data-palette` on `<html>`, saved in `localStorage` (`smeach.palette`) and set
  before first paint by `index.html`; `src/lib/palette.ts` owns it afterwards.
  This is a development aid: remove the `<select>` in `Layout.tsx` and the
  unused palette blocks in `styles.css` once one is chosen.

## Deploying

Any static host works. Build, then publish `dist/`, with a rewrite sending all
paths to `index.html` (`public/_redirects` already does this on Netlify):

```bash
npm run build && npx netlify deploy --prod --dir=dist
```
