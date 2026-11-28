import type { Db, Post, Thread } from '../lib/types'
import type { FormatId } from './formats'

/**
 * Demo content. Replies may write `>>{i}` to quote the i-th post of their own
 * thread (0 = the OP); it is rewritten to the real global post number when the
 * database is built, so cross-post links stay valid.
 */
type SeedThread = {
  board: string
  format: FormatId
  title: string
  body: string
  tags: string[]
  img?: boolean
  /** Hours ago the OP was posted. */
  age: number
  replies?: string[]
}

const SEED: SeedThread[] = [
  {
    board: 'academia/courses/compsci', format: 'advice', age: 5, img: true,
    title: 'COMP3000 general — supervisor meetings, scope creep, survival',
    body: "Rolling thread for final year project chat.\n\nMy supervisor keeps saying \"that's ambitious\" in a tone I can't read. Is that encouragement or a warning? Post your scope and let's talk each other down.",
    tags: ['fyp', 'supervisors', 'deadlines'],
    replies: [
      'It is a warning. It is always a warning.',
      ">>{1}\nHarsh but accurate. I cut two of my four features in week 4 and it was the best decision I made.",
      "Write the evaluation chapter plan before you write any more code. You will discover half your features produce nothing measurable.",
      ">>{3}\nThis is the advice I needed in October rather than now.",
      'Weekly meetings even when you have nothing. Especially when you have nothing.',
    ],
  },
  {
    board: 'academia/courses/compsci', format: 'question', age: 2,
    title: 'Why does my template deduce const char* instead of std::string?',
    body: "Minimal case:\n\ntemplate<typename T> void f(T x);\nf(\"hello\");\n\nT comes out as const char* and all my string handling breaks. I understand *that* it happens, I don't understand the rule behind it.",
    tags: ['templates', 'type-deduction'],
    replies: [
      'String literals are arrays of const char that decay to pointers in by-value template deduction. std::string never enters the picture — nothing asked for a conversion.',
      ">>{1}\nRight. If you want a string, ask for one: f(std::string(\"hello\")) or use std::string_view as the parameter type.",
      'Use f<std::string>("hello") if you want to force it, but string_view is usually what you actually wanted.',
    ],
  },
  {
    board: 'academia/courses/compsci', format: 'rant', age: 9, img: true,
    title: 'Forty seconds to compile one translation unit and I changed a comment',
    body: "Header-only libraries were a mistake. Modules were promised in 2020. I am still here, watching a progress bar, aging.",
    tags: ['build-times', 'modules'],
    replies: ['ccache. Right now. Go.', ">>{1}\nAlready on it. Still forty seconds on a cold cache.", 'Precompiled headers bought me 60%. Ugly, worked.'],
  },
  {
    board: 'academia/courses/compsci', format: 'question', age: 14,
    title: 'ELI5: what is actually on the stack when I call a function?',
    body: "I know \"the stack grows down\" and \"locals live there\" but I cannot picture a single frame. What is physically written, in order?",
    tags: ['memory', 'abi', 'fundamentals'],
    replies: [
      'Return address, saved frame pointer, then space for locals. Arguments depend on the ABI — on x86-64 Linux the first six go in registers, not memory.',
      ">>{1}\nThe register part is the bit nobody tells you and it explains why small functions are so cheap.",
      'Compile with -S and read the prologue. Twenty minutes with real output beats any diagram.',
    ],
  },
  {
    board: 'academia/courses/compsci', format: 'advice', age: 30,
    title: 'A short guide to reading valgrind output without panicking',
    body: "Three things to look at first:\n\n1. Was it an invalid read or an invalid write? Writes are urgent.\n2. The top frame in *your* code, not the top frame overall.\n3. \"definitely lost\" before \"still reachable\" — still reachable is usually fine.\n\nEverything else is detail.",
    tags: ['debugging', 'memory', 'tools'],
    replies: ['Adding: run with --track-origins=yes when you get uninitialised value warnings. Slow but it names the birthplace.', 'Saved. The still-reachable thing cost me an afternoon once.'],
  },
  {
    board: 'academia/courses/compsci', format: 'question', age: 1,
    title: 'Why is my list comprehension slower than the for loop here?',
    body: "Comprehension builds a 2M element list and I append in a loop in the other version. The loop wins by 15%. I thought comprehensions were always faster.",
    tags: ['performance', 'cpython'],
    replies: [
      'Are you measuring with the list materialised in both cases? If the loop version is doing work lazily you are timing different programs.',
      ">>{1}\nThat was it. The loop version broke early on a condition I forgot about. Comprehension wins by 30% once fixed.",
    ],
  },
  {
    board: 'academia/courses/compsci', format: 'advice', age: 20, img: true,
    title: 'Packaging a small CLI in 2026 — what is the boring correct answer?',
    body: "Not a library, just a script with three dependencies that colleagues should be able to install. Every tutorial recommends something different and half of them are from 2019.",
    tags: ['packaging', 'tooling'],
    replies: [
      'pyproject.toml with a [project.scripts] entry point, then tell people to use pipx or uv tool install. That is the whole answer.',
      ">>{1}\nSeconding. Do not write setup.py. Do not read anything that tells you to write setup.py.",
      'If they are not Python people, ship a single-file build with PyInstaller and skip the entire conversation.',
    ],
  },
  {
    board: 'creative/dev', format: 'discussion', age: 7,
    title: 'Is the framework churn genuinely slowing down or have I just stopped looking?',
    body: "Feels like the last two years have been consolidation rather than a new thing every quarter. Curious whether that matches anyone else's experience or whether I have simply aged out of the news cycle.",
    tags: ['frameworks', 'industry'],
    replies: [
      'Both. The churn moved from frameworks to build tooling and you stopped reading about build tooling.',
      ">>{1}\nBrutal and fair.",
      'Hiring side: job ads have been noticeably more stable in what they ask for. That is a real signal.',
    ],
  },
  {
    board: 'creative/dev', format: 'general', age: 11, img: true,
    title: 'Built a tiny static site generator that is just 200 lines of shell',
    body: "Markdown in, HTML out, no dependencies beyond pandoc. It does exactly what I need and nothing else, which after three years of fighting a real SSG feels like a holiday.",
    tags: ['tools', 'shell', 'side-project'],
    replies: ['Link? Genuinely interested in the template handling.', ">>{1}\nIt is a heredoc. That is the template handling.", 'This is the correct amount of software.'],
  },
  {
    board: 'academia/courses/compsci', format: 'question', age: 3, img: true,
    title: 'KV cache memory blew up when I doubled context — expected or am I leaking?',
    body: "4k to 8k context roughly quadrupled cache memory rather than doubling. Batch size unchanged. Is there a quadratic term I am forgetting?",
    tags: ['inference', 'memory', 'transformers'],
    replies: [
      'KV cache itself is linear in sequence length. Quadratic smells like you are keeping attention scores around, or your framework is materialising a full mask.',
      ">>{1}\nMask was it. Was building a dense [T,T] bool mask per layer per step.",
      ">>{2}\nClassic. Switch to a causal flag your attention kernel understands and it disappears entirely.",
    ],
  },
  {
    board: 'academia/courses/compsci', format: 'question', age: 26,
    title: 'ELI5: what does temperature actually change?',
    body: "I know higher is \"more random\" but what is the operation? Does it change which tokens are possible or only how likely they are?",
    tags: ['sampling', 'fundamentals'],
    replies: [
      'It divides the logits before the softmax. Nothing becomes newly possible — the gaps between probabilities just get flatter or sharper.',
      ">>{1}\nSo at temperature 0 it is pure argmax and at very high temperature it approaches uniform. That clicked, thank you.",
      'Worth adding: top-k and top-p *do* change what is possible. Temperature alone does not.',
    ],
  },
  {
    board: 'academia/courses/compsci', format: 'discussion', age: 40,
    title: 'Are we still pretending ImageNet accuracy means anything for deployment?',
    body: "Every model I have shipped has been bottlenecked by data distribution, not by the last 2% on a benchmark from 2012. Yet it is still the first number in every paper.",
    tags: ['benchmarks', 'deployment'],
    replies: ['It is a sanity check, not a target. The problem is reviewers treating it as a target.', 'Robustness benchmarks exist now and nobody reports them, which tells you something.'],
  },
  {
    board: 'academia/courses/compsci', format: 'question', age: 48,
    title: 'Intuition for why the halting problem reduction feels like cheating',
    body: "I follow the diagonal argument line by line and I still feel like I have been pickpocketed. Does anyone have a framing that makes it feel inevitable rather than clever?",
    tags: ['computability', 'proofs'],
    replies: [
      'Think of it as self-reference rather than diagonalisation. Any system expressive enough to describe itself can be asked a question it cannot answer about itself.',
      ">>{1}\nThe liar paradox framing helped me more than the formal proof ever did.",
    ],
  },
  {
    board: 'creative/dev', format: 'advice', age: 60, img: true,
    title: 'Setting up a reproducible dev box without going full NixOS',
    body: "Devcontainers plus a 40-line bootstrap script got me 90% of the benefit for 10% of the learning curve. Writing up the setup in case anyone else bounced off Nix twice like I did.",
    tags: ['devenv', 'containers', 'reproducibility'],
    replies: ['Bounced off Nix three times. Reading this with interest.', ">>{1}\nThe fourth time sticks. Allegedly.", 'Devcontainers plus mise covers almost everything for me.'],
  },
  {
    board: 'academia/courses/maths', format: 'question', age: 16,
    title: 'ELI5: p-value, one more time, assume previous explanations failed',
    body: "I have read the Wikipedia article four times. I can recite the definition. I cannot use it in a sentence that is also correct.",
    tags: ['inference', 'fundamentals'],
    replies: [
      'If nothing interesting were happening, how often would you see data at least this odd? That number is the p-value. It says nothing about whether something interesting *is* happening.',
      ">>{1}\nThe \"says nothing about\" clause is the part every explanation skips.",
      'Try explaining it to someone else tomorrow. You will find the exact spot where your understanding is thin.',
    ],
  },
  {
    board: 'academia/courses/maths', format: 'question', age: 34,
    title: 'Where exactly does uniform convergence save you and pointwise does not?',
    body: "I can state both definitions. I want a single concrete example where the difference bites, ideally one I can hold in my head.",
    tags: ['sequences', 'counterexamples'],
    replies: ['x^n on [0,1]. Pointwise limit is discontinuous, each term is continuous. Uniform convergence would have forbidden that.', ">>{1}\nThat is the one. Every course shows it and mine somehow did not."],
  },
  {
    board: 'academia/courses/maths', format: 'general', age: 72,
    title: 'Visualised every graph on 7 vertices by chromatic number',
    body: "Took longer to render than to compute. The clustering around 3 and 4 is much starker than I expected.",
    tags: ['graphs', 'visualisation'],
    img: true,
    replies: ['Beautiful. What did you render with?', ">>{1}\nmatplotlib and patience."],
  },
  {
    board: 'academia/stem', format: 'discussion', age: 52,
    title: 'Does anyone else find the "shut up and calculate" advice actively harmful?',
    body: "It got me through second year and left me unable to explain a single result to a non-physicist, including myself at 3am.",
    tags: ['pedagogy', 'quantum'],
    replies: ['It is advice for exams, not for understanding, and nobody labels it as such.', 'Interpretation without calculation is worse. Both or neither.'],
  },
  {
    board: 'academia/courses', format: 'advice', age: 4, img: true,
    title: 'Three weeks out, four modules, zero past papers done. Triage plan?',
    body: "Be realistic with me. I have 21 days and I have been in denial for about 40.",
    tags: ['revision', 'panic', 'time-management'],
    replies: [
      'Past papers from day one, not day fifteen. You learn what is actually asked, which is narrower than the syllabus every time.',
      ">>{1}\nThis. Mark scheme in hand, do one paper per module this week and you will know where you stand.",
      'Pick the module with the heaviest weighting and the worst current standing. Everything else gets the leftovers.',
      ">>{3}\nCold but correct. I tried to be fair to all four modules and did badly in all four.",
    ],
  },
  {
    board: 'academia/courses', format: 'question', age: 23,
    title: 'Do resit marks get capped at 40 here or is that a different university?',
    body: "Asked two people, got two answers, and the handbook phrasing is ambiguous enough that I think it was written to be.",
    tags: ['regulations', 'resits'],
    replies: ['Capped at the pass mark for first resits unless you have extenuating circumstances approved. Check the version of the handbook for your cohort year, they changed it.', ">>{1}\nCohort year is the detail everyone misses."],
  },
  {
    board: 'uni/housing', format: 'advice', age: 6,
    title: 'Landlord wants six weeks deposit — is that even legal?',
    body: "Five week cap is what I remember reading but he is insisting it is six because the rent is above some threshold. Smells wrong.",
    tags: ['tenancy', 'deposits', 'legal'],
    replies: [
      'Five weeks is the cap below £50k annual rent. Unless you are paying over £960 a week, he is wrong, and he probably knows it.',
      ">>{1}\nAsk for it in writing. Watch the number become five.",
      'Deposit must also be in a government-backed scheme within 30 days. Ask which one. That question alone sorts a lot of landlords.',
    ],
  },
  {
    board: 'uni/housing', format: 'rant', age: 29, img: true,
    title: 'Viewing had eleven people in a two-bed and the agent called it "cosy"',
    body: "Mould on the window frame photographed as \"period character\". I would laugh if I were not applying.",
    tags: ['agents', 'viewings'],
    replies: ['Take photos of everything on the day you move in. Everything.', ">>{1}\nAnd timestamp them. Saved me £400."],
  },
  {
    board: 'uni/info', format: 'advice', age: 8,
    title: 'Placement offer vs staying on campus for a research assistant role',
    body: "Industry placement pays roughly double. RA role is with the person I would want as a PhD supervisor. I keep going back and forth.",
    tags: ['placements', 'research', 'decisions'],
    replies: [
      'If PhD is genuinely on the table the RA role is worth more than the salary gap. If you are 60/40 on it, take the money.',
      ">>{1}\nAgreed, and ask the supervisor directly whether this leads anywhere. Most will tell you honestly.",
      'Did the placement. No regrets, but I was never going to do a PhD. Know which person you are.',
    ],
  },
  {
    board: 'uni/info', format: 'question', age: 44,
    title: 'How long is too long to wait before chasing after a final round?',
    body: "Nine working days, no word, recruiter said \"early next week\" two weeks ago.",
    tags: ['interviews', 'etiquette'],
    replies: ['Chase at day five. You are well past polite.', ">>{1}\nSent. Reply within the hour. Should have done it last week."],
  },
  {
    board: 'uni/societies', format: 'challenge', age: 12, img: true,
    title: 'CompSoc game jam is back — 48 hours, March, sign-ups open',
    body: "Teams of up to four, theme announced at the start, no prior experience needed. Last year produced three genuinely good games and one thing that crashed on launch and won a prize anyway.",
    tags: ['events', 'gamejam', 'compsoc'],
    replies: ['Is there a hardware loan pool this year?', ">>{1}\nYes, laptops and a few controllers. Email the committee.", 'The crashing one was mine. Thank you.'],
  },
  {
    board: 'interests/vidgames', format: 'general', age: 18, img: true,
    title: 'Six months on a game about running a library. Demo is up.',
    body: "No combat, no crafting, just cataloguing and gentle conversations with people who return books late. I have no idea if there is an audience but I enjoyed making it.",
    tags: ['gamedev', 'demo', 'cosy'],
    replies: ['There is absolutely an audience. Wishlisted.', ">>{1}\nSecond this, the genre is small but extremely loyal.", 'Does the cataloguing system have a real classification scheme behind it?', ">>{3}\nDewey, slightly simplified. Nobody has noticed until now."],
  },
  {
    board: 'interests/vidgames', format: 'discussion', age: 36,
    title: 'Does any RPG handle a 200-hour save without the economy collapsing?',
    body: "Every long game I finish ends with me unable to spend money on anything. Is that a design failure or just what endgames are?",
    tags: ['design', 'economy', 'endgame'],
    replies: ['Sinks have to scale with the player or they stop being sinks. Most games stop adding them around hour 40.', ">>{1}\nAnd the ones that do scale usually do it by inflating prices, which feels worse than having nothing to buy."],
  },
  {
    board: 'interests/vidgames', format: 'rant', age: 21,
    title: 'Aim trainers made me worse at the actual game',
    body: "Flicks are immaculate. Positioning is a disaster. Spent three months optimising the one skill that was not my bottleneck.",
    tags: ['practice', 'aim'],
    replies: ['Classic. Mechanics are measurable so people train them. Decision-making is not, so people do not.', ">>{1}\nThis sentence is going to annoy me all week because it also describes my revision."],
  },
  {
    board: 'creative/dev', format: 'discussion', age: 10, img: true,
    title: 'Local-first software: genuine shift or a niche that will stay niche?',
    body: "Sync is the hard part and always has been. CRDTs made it tractable but not easy. Curious whether people think this breaks out of the enthusiast bubble in the next few years.",
    tags: ['local-first', 'sync', 'crdt'],
    replies: [
      'It breaks out the moment a mainstream app ships it invisibly and nobody has to learn the term.',
      ">>{1}\nWhich is sort of the point — the successful version of this is one nobody talks about.",
      'The privacy argument gets it adopted faster than the offline argument. Offline is a nice-to-have for most people, privacy is becoming a purchase criterion.',
      ">>{3}\nStrongly agree. Offline-first was pitched for a decade and went nowhere on that framing alone.",
    ],
  },
  {
    board: 'uni/campus', format: 'discussion', age: 15,
    title: 'Lecture recordings: attendance dropped, pass rates did not. What now?',
    body: "Department is treating the attendance drop as a problem to solve. The outcome data does not support that framing and nobody seems to want to say so out loud.",
    tags: ['teaching', 'policy', 'attendance'],
    replies: [
      'Attendance is measurable and outcomes are slow, so attendance becomes the target. Goodhart, as usual.',
      ">>{1}\nThe honest version is that lectures were never the point for a lot of courses, and recordings made that visible.",
      'Seminars are where it actually matters and nobody tracks those properly.',
    ],
  },
  {
    board: 'interests/series', format: 'rant', age: 55,
    title: 'Every streaming service now has worse search than a 2008 torrent site',
    body: "I know the film exists. I know the exact title. Four results, none of them it, two of them unrelated reality shows.",
    tags: ['streaming', 'ux'],
    replies: ['Search surfaces what they have rights to and want to push. It is not broken, it is working as specified.', ">>{1}\nThat is worse, somehow."],
  },
  {
    board: 'interests/hobbies', format: 'question', age: 27,
    title: 'Monitors or headphones first on a £300 budget and an untreated room?',
    body: "Bedroom, carpet, one window, lots of parallel walls. Mixing mostly electronic.",
    tags: ['gear', 'mixing', 'budget'],
    replies: ['Headphones. £300 of monitors in an untreated room is £300 of lying to yourself.', ">>{1}\nAnd put the leftover into a reference track habit, which costs nothing."],
  },
  {
    board: 'interests/hobbies', format: 'advice', age: 38, img: true,
    title: 'Five meals under £2 a portion that are not just rice and beans',
    body: "Costed at supermarket own-brand prices this month. All of them freeze. None of them require equipment beyond one pan and an oven tray.",
    tags: ['budget', 'batch-cooking', 'recipes'],
    replies: ['The chickpea one carried me through second year.', ">>{1}\nIt carried everyone through second year.", 'Add a bag of frozen spinach to any of these and the nutrition improves more than the cost.'],
  },
  {
    board: 'uni/sports', format: 'advice', age: 32,
    title: 'Three gym sessions a week around a lab-heavy timetable — what gets cut?',
    body: "Cannot do more than three and some weeks only two. What is the minimum viable programme that still progresses?",
    tags: ['programming', 'strength', 'time-management'],
    replies: ['Full body three times a week. Compound lifts, two accessories, out in 50 minutes. Progresses for years.', ">>{1}\nAnd on two-session weeks, do not change the plan, just do two. Consistency beats the schedule being pretty."],
  },
  {
    board: 'uni/info', format: 'question', age: 42,
    title: 'ELI5: what the student loan repayment threshold actually means for take-home pay',
    body: "Does crossing the threshold mean all of my salary gets deducted from, or only the part above it?",
    tags: ['student-loan', 'tax', 'fundamentals'],
    replies: [
      'Only the part above it, at 9%. Earning £1 over the threshold costs you 9p, not a cliff edge.',
      ">>{1}\nThe cliff-edge belief is extremely widespread and makes people turn down raises. Worth repeating constantly.",
    ],
  },
  {
    board: 'creative/writing', format: 'challenge', age: 64,
    title: 'Wrote 500 words a day for 100 days. Here is what the curve looked like.',
    body: "Quality did not improve steadily. It got worse around day 30, flat until 60, then noticeably better. If I had quit at the dip I would have concluded the whole thing was pointless.",
    tags: ['habits', 'practice'],
    img: true,
    replies: ['The dip is real and nobody warns you about it.', ">>{1}\nI quit at the dip twice before this.", 'Same shape in drawing, music and code. It is just what learning looks like from the inside.'],
  },
  {
    board: 'life/stories', format: 'question', age: 1,
    title: 'Can we get tag filtering that persists across boards?',
    body: "I follow #fyp across four different boards and reselecting it every time is the only friction I have hit so far.",
    tags: ['feature-request', 'tags', 'ux'],
    replies: ['Noted. Saved filters are on the list, likely after the thread view settles.', ">>{1}\nHappy to wait, just wanted it written down somewhere."],
  },
]

const HOUR = 3600_000

export function buildSeed(now = Date.now()): Db {
  const threads: Thread[] = []
  const posts: Post[] = []
  let threadId = 1
  let postId = 1001 // post numbers start somewhere believable

  for (const s of SEED) {
    const createdAt = now - s.age * HOUR
    const replies = s.replies ?? []
    // Replies land between the OP and now, newest last.
    const span = Math.max(0.5, s.age * 0.8)
    const times = replies.map((_, i) => createdAt + ((i + 1) / (replies.length + 1)) * span * HOUR)
    const ids = [postId, ...replies.map((_, i) => postId + i + 1)]

    const resolve = (body: string) => body.replace(/>>\{(\d+)\}/g, (_m, i) => `>>${ids[Number(i)] ?? ids[0]}`)

    posts.push({
      id: postId++,
      threadId,
      body: resolve(s.body),
      token: `seed-op-${threadId}`,
      isOp: true,
      createdAt,
    })
    replies.forEach((body, i) => {
      posts.push({
        id: postId++,
        threadId,
        // Roughly a third of replies come from the OP coming back.
        token: i % 3 === 1 ? `seed-op-${threadId}` : `seed-${threadId}-${i}`,
        isOp: i % 3 === 1,
        body: resolve(body),
        createdAt: Math.round(times[i]),
      })
    })

    threads.push({
      id: threadId,
      boardPath: s.board,
      title: s.title,
      format: s.format,
      tags: s.tags.slice(0, 5),
      createdAt,
      lastReplyAt: replies.length ? Math.round(times[times.length - 1]) : createdAt,
      replyCount: replies.length,
      hasImage: Boolean(s.img),
    })
    threadId++
  }

  return { threads, posts, nextThreadId: threadId, nextPostId: postId }
}
