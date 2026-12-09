/* ----------------------------------------------------------------
   The ideation mind map. Everything on the map comes from this file:
   edit, add or remove entries and the map re-lays itself out.

   Each thread is one line of inquiry. It moves through three stages:
     observations  what you noticed            (triangles on the map)
     data          what you collected          (squares)
     next          where it goes from here     (circles; dashed until done)

   Item fields
     id      unique within the thread, used for links
     label   short, shown on the map (keep it to ~3 words)
     note    the longer thought, shown in the side panel when selected
     value   optional, data only: a number that leads the bubble ("62%")
     image   optional: a URL or an import, shown big on the item's card
     points  optional, observations and next steps: the key points, one
             short line each (without it the card shows `note`)
     links   optional, data only: [{ label, url }] articles or sources
     images  optional, data only: a list of picture URLs
     done    optional, next steps only: true draws a solid line

   `image` on a thread is the picture on its card.

   `writeup` on a thread is your short write-up: a list of paragraphs,
   shown on a card on the right when someone opens the thread. Keep it
   to two or three short paragraphs.

   `updated` (YYYY-MM-DD) on a thread is what the sign-up panel shows as
   the latest change. Bump it whenever you post something new.

   The three threads below are placeholders. Rewrite them with your own.
---------------------------------------------------------------- */

export const mindMapOwner = {
  name: "Deeksha Satapathy",
  intro:
    "A working map of how ideas move here: something gets noticed, it is checked against real evidence, and then it turns into a next step. Threads grow as the work does.",
};

/* ----------------------------------------------------------------
   Who's visiting. The sign-up pill asks "and you are a ___" and the
   visitor types anything. The first entry whose `words` appear in what
   they typed decides which thread they're pointed to after connecting
   ("UX designer" matches "design"). No match: the latest updated thread.
     words   lowercase bits of text to look for
     thread  the id of the thread to recommend
---------------------------------------------------------------- */

export const visitorRoles = [
  { words: ["design", "ux", "product"], thread: "calm-interfaces" },
  { words: ["engineer", "developer", "dev", "code", "frontend"], thread: "calm-interfaces" },
  { words: ["founder", "ceo", "startup", "bitcoin", "crypto", "web3"], thread: "bitcoin-onboarding" },
  { words: ["recruit", "hiring", "talent"], thread: "calm-interfaces" },
  { words: ["brand", "marketing", "architect", "interior", "artist"], thread: "spaces-that-feel" },
  { words: ["student", "learn"], thread: "spaces-that-feel" },
];

/* ----------------------------------------------------------------
   Members, shown beside the zoom buttons: a few faces and a count.
   PLACEHOLDERS for now — swap in real people (with their OK) and the
   real number. `photo` is optional: a URL or an import; without one the
   circle shows the first letter of the name on `tone`.
---------------------------------------------------------------- */

export const mapMembers = {
  count: 128,
  people: [
    { name: "Aanya", tone: "#1a1a1a" },
    { name: "Kabir", tone: "#0d0d0d" },
    { name: "Mira", tone: "#262626" },
  ],
};

export const threads = [
  {
    id: "calm-interfaces",
    title: "Calm interfaces",
    question: "Why do dense dashboards feel quieter when motion is slowed down?",
    status: "active",
    updated: "2026-11-24",
    image: "/aurora-cover.jpg",
    writeup: [
      "This started on my own portfolio. The dashboards I liked most were not the emptiest ones, they were the ones that moved slowly.",
      "So I slowed everything down and watched people use both versions. Most chose the slower one without being able to say why. The next step is making those timings a rule, not a mood.",
    ],
    observations: [
      {
        id: "o1",
        label: "Slow fades read as calm",
        note: "In walkthroughs people described 400ms+ transitions as 'calm' and anything under 200ms as 'busy', even with the same layout.",
        points: ["Fades over 400ms were called “calm”", "Under 200ms read as “busy”", "Same layout; only the timing changed"],
      },
      { id: "o2", label: "Glass hides density", note: "Translucent surfaces made a 40-item screen feel lighter than the same screen on solid cards." },
      { id: "o3", label: "Hover is a promise", note: "Elements that react on hover get clicked about twice as often, whether or not they lead anywhere." },
    ],
    data: [
      { id: "d1", label: "Sessions observed", value: "12", note: "Twelve recorded sessions across two prototypes, 25 minutes each." },
      { id: "d2", label: "Preferred slow motion", value: "9/12", note: "Nine of twelve picked the slower prototype when asked which felt easier to stay in." },
      { id: "d3", label: "Time on page", value: "+38%", note: "Median time on the case-study pages rose 38% after the motion pass." },
      {
        id: "d4",
        label: "Heatmap notes",
        note: "Click heatmaps clustered on the glass widgets rather than on the text links beside them.",
        links: [
          { label: "Heatmap write-up (placeholder)", url: "https://example.com/heatmaps" },
          { label: "Why glass draws the eye (placeholder)", url: "https://example.com/glass" },
        ],
        images: ["/demo-article.svg", "/demo-article-2.svg"],
      },
    ],
    next: [
      { id: "n1", label: "Motion tokens", done: true, note: "Turned the timings into shared tokens so every surface eases the same way." },
      { id: "n2", label: "Reduced-motion pass", note: "Check that the calm still reads when motion is switched off." },
    ],
  },
  {
    id: "bitcoin-onboarding",
    title: "Bitcoin onboarding",
    question: "Where do first-time users lose trust while setting up a wallet?",
    status: "active",
    updated: "2026-11-18",
    image: "/podcaster-subscribe.webp",
    writeup: [
      "Setting up a wallet asks a stranger to trust you with their money before they understand anything. Most of the drop-off I saw happened at the seed phrase, not at sign-up.",
      "I'm testing a staged backup and plain-language help to see if the fear can be moved later, to a moment when people already feel in control.",
    ],
    observations: [
      {
        id: "o1",
        label: "Seed phrase panic",
        note: "The backup step is where most people slow down, reread, and ask if they did it right.",
        points: ["Everyone slowed down at the backup step", "Most reread the words twice", "Several asked “did I do it right?”"],
      },
      { id: "o2", label: "Jargon walls", note: "Words like 'UTXO' and 'fee rate' appeared before people had sent anything." },
    ],
    data: [
      {
        id: "d1",
        label: "Interviews",
        value: "18",
        note: "Eighteen interviews with people setting up their first wallet.",
        links: [{ label: "Interview notes (placeholder)", url: "https://example.com/interviews" }],
        images: ["/demo-article-3.svg"],
      },
      { id: "d2", label: "Dropped at backup", value: "41%", note: "41% of test users stopped at the seed-phrase screen in the original flow." },
      { id: "d3", label: "Hackathon feedback", note: "Judges and mentors flagged the backup flow as the most anxious moment." },
    ],
    next: [
      { id: "n1", label: "Staged backup flow", done: true, note: "Split the backup into three short steps with a check at the end." },
      { id: "n2", label: "Plain-language glossary", note: "Inline definitions that appear only when a term is first used." },
      { id: "n3", label: "Retest with 10 users", note: "Run the new flow with ten new people and compare drop-off." },
    ],
  },
  {
    id: "spaces-that-feel",
    title: "Spaces that feel",
    question: "Can a brand identity carry the feeling of a physical room?",
    status: "exploring",
    updated: "2026-10-30",
    image: "/garden-wide.webp",
    writeup: [
      "Some rooms make you lower your voice the moment you walk in. I want to know if a brand can do that on a screen, with colour, spacing and texture instead of walls.",
      "This one is still loose: a collection of rooms and the words people use for them, before any rules.",
    ],
    observations: [
      { id: "o1", label: "Texture over colour", note: "People remembered materials (paper, linen, stone) more than palettes." },
      { id: "o2", label: "Sound shapes memory", note: "Visitors described the room by its sound before its look." },
    ],
    data: [
      { id: "d1", label: "Site visits", value: "6", note: "Six spaces visited and photographed for the material study." },
      { id: "d2", label: "Material board", note: "A board of 30 swatches sorted by how warm people said they felt." },
    ],
    next: [
      { id: "n1", label: "Texture study", note: "Translate the three warmest materials into digital surfaces." },
      { id: "n2", label: "Soundscape test", note: "Try ambient sound on the portfolio and measure whether people stay longer." },
    ],
  },
];
