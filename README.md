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
- **Text first.** No images, no feeds, no algorithmic profiles. Just threads and replies.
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
       -**Formats**: Question, Advice, TIL, JustSharing, ELI5, DAE, HotTake, Discussion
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
│   └── _redirects          SPA fallback for static hosts
├── src/
│   ├── main.tsx            entry point, router provider
│   ├── App.tsx             routes — one catch-all parses arbitrarily deep paths
│   ├── styles.css          all styling: tokens, mobile-first, dark mode
│   ├── data/
│   │   ├── categories.ts   the board tree and home-page panels
│   │   ├── formats.ts      the eight predefined thread formats
│   │   └── seed.ts         37 demo threads with replies
│   ├── lib/
│   │   ├── types.ts        Thread, Post, Db
│   │   ├── store.ts        queries + mutations, persisted to localStorage
│   │   ├── rank.ts         hot score and relative times
│   │   ├── identity.ts     anonymous token and per-thread poster IDs
│   │   ├── hash.ts         FNV-1a
│   │   └── thumb.ts        generated placeholder thumbnails
│   ├── components/
│   │   ├── Layout.tsx      masthead, footer, demo reset
│   │   ├── ThreadCard.tsx
│   │   ├── Sidebar.tsx     sub-boards and tag filters
│   │   ├── PostBody.tsx    greentext and >>N rendering
│   │   └── NewThreadForm.tsx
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
- **Pictures are generated.** There is no upload pipeline; a thread marked as
  having an image gets a deterministic SVG gradient derived from its ID.
- **No accounts, moderation, reporting, search or rate limiting.** Anonymity is
  the only identity model implemented.
- Because posts are per-browser, two people do not see each other's threads.

## Design log

**2026-11-28 — initial prototype.**

Built from the wireframes rather than from the earlier written brief, which the
wireframes supersede. Decisions worth recording:

- *Front-end only.* The brief specified Netlify Functions and Netlify
  Postgres. For a prototype whose purpose is to judge layout and interaction,
  a provisioned database is friction without payoff, so persistence is
  `localStorage` behind a four-function module that a real API can replace.
- *Panels are presentation, not URL structure.* The wireframe writes category
  links as `/cs` and `/cs/subca/subca`, so the home page's six panels group
  boards visually but do not appear in paths. One catch-all route parses
  arbitrarily deep paths; a trailing `/t/<id>` means a thread.
- *Boards include their descendants.* `/cs` lists threads from `/cs/cpp` and
  `/cs/ai/llm` too, otherwise parent boards look empty.
- *Tags are derived, not configured.* The sidebar lists the tags actually used
  on threads in that board's subtree, ordered by frequency, so the filter list
  can never drift from the content.
- *Filter state in the URL* so views are linkable and survive reloads.
- *One stylesheet, no UI library.* Mobile-first with two breakpoints (560px,
  900px); the sidebar collapses to a toggle below 900px. Dark mode via
  `prefers-color-scheme`.

## Deploying

Any static host works. Build, then publish `dist/`, with a rewrite sending all
paths to `index.html` (`public/_redirects` already does this on Netlify):

```bash
npm run build && npx netlify deploy --prod --dir=dist
```
