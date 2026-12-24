/* The desktop menu (Dock.jsx), the gradient behind the pages, and the pages
   set beside the menu. Everything sits on one grid: a 14px margin, 6px
   between blocks, 24px corners. Phones and tablets keep their own layout. */
const SANS = "'Neue Haas Grotesk Display Pro', 'Inter Tight', 'Helvetica Neue', Arial, sans-serif";

export const DOCK_CSS = `
.dk { --dw:312px; --row:46px; --talk:65px; --pic:clamp(176px, calc(100vh - 490px), 290px); --gap:6px;
  position:absolute; z-index:30; left:14px; top:14px; width:var(--dw); display:flex; flex-direction:column; gap:var(--gap);
  font-family:${SANS}; color:#14130f; letter-spacing:0; pointer-events:none; }
.dk > * { pointer-events:auto; }

/* the toggle: the two menus as one pill, a light plate sliding between them */
.dk-switch { position:relative; flex:none; height:65px; box-sizing:border-box; padding:4px; display:grid; grid-template-columns:1fr 1fr; border-radius:99px;
  background:rgba(58,57,54,0.92); box-shadow:inset 0 0 0 1px rgba(255,255,255,0.1); }
.dk-plate { position:absolute; left:4px; top:4px; bottom:4px; width:calc(50% - 4px); border-radius:99px; background:#f4f2ee; box-shadow:0 4px 12px -4px rgba(0,0,0,0.5);
  transition:transform 460ms cubic-bezier(.3,1.15,.4,1); }
.dk[data-view="work"] .dk-plate { transform:translateX(100%); }
.dk-switch button { all:unset; position:relative; box-sizing:border-box; display:flex; align-items:center; gap:9px; min-width:0; padding-left:6px; border-radius:99px; cursor:inherit;
  font-size:13px; font-weight:600; text-transform:uppercase; white-space:nowrap; color:rgba(247,247,244,0.82); transition:color 260ms; }
.dk-switch button[aria-current] { color:#17150f; }
.dk-switch button:not([aria-current]):hover { color:#fff; }
.dk :is(.dk-switch button, .dk-row):focus-visible { outline:2px solid #F2D766; outline-offset:2px; }

/* the list for this page */
.dk-list { flex:none; box-sizing:border-box; padding:6px; border-radius:24px; background:#fbfaf7; }
.dk-row { all:unset; box-sizing:border-box; display:flex; align-items:center; gap:14px; width:100%; height:var(--row); padding:0 14px 0 8px; border-radius:18px; cursor:inherit;
  font-size:16px; font-weight:400; letter-spacing:-0.01em; color:#14130f; transition:background 200ms; animation:dk-in 380ms cubic-bezier(.16,.84,.24,1) backwards; animation-delay:calc(var(--i) * 35ms); }
.dk-row:hover { background:rgba(20,19,15,0.045); }
.dk-row[aria-current] { background:#edebe5; }
.dk-ico { flex:none; display:grid; place-items:center; width:32px; height:32px; border-radius:50%; background:#000; color:#ececea; }
.dk-count { margin-left:auto; min-width:26px; box-sizing:border-box; padding:4px 8px; border-radius:8px; text-align:center; font-size:13px; line-height:1; color:rgba(20,19,15,0.55); font-variant-numeric:tabular-nums; }
.dk-row[aria-current] .dk-count { background:#F2D766; color:#3b3009; }
.dk-go { margin-left:auto; color:rgba(20,19,15,0.5); transition:transform 300ms cubic-bezier(.2,.8,.2,1); }
.dk-row:hover .dk-go { transform:translate(2px,-2px); }

/* the blocks under the list */
.dk-tile { box-sizing:border-box; border-radius:24px; background:#fbfaf7; overflow:hidden; }
.dk-slot { position:relative; flex:none; height:var(--pic); }
.dk-slot > .dk-tile { position:absolute; inset:0; }
@keyframes dk-in { from { opacity:0; transform:translateY(12px); } }

/* the picture box: the picture melts into the box, its name at the foot */
.dk-pic { appearance:none; border:0; padding:0; margin:0; display:block; width:100%; height:100%; font:inherit; text-align:left; text-decoration:none; color:#14130f; cursor:inherit; animation:dk-in 460ms 100ms cubic-bezier(.16,.84,.24,1) backwards; }
.dk-pic-art { position:absolute; inset:0; isolation:isolate;
  -webkit-mask-image:radial-gradient(56% 52% at 50% 42%, #000 42%, rgba(0,0,0,0.72) 62%, rgba(0,0,0,0.22) 84%, transparent 100%); mask-image:radial-gradient(56% 52% at 50% 42%, #000 42%, rgba(0,0,0,0.72) 62%, rgba(0,0,0,0.22) 84%, transparent 100%);
  }
.dk-pic img { position:absolute; left:0; top:0; width:100%; height:100%; object-fit:cover; display:block; transition:transform 900ms cubic-bezier(.2,.8,.2,1); }
.dk-pic:hover img { transform:scale(1.035); }
.dk-pic-foot { position:absolute; left:0; right:0; bottom:0; display:flex; align-items:center; gap:14px; padding:26px 20px 14px 14px; background:linear-gradient(180deg, rgba(251,250,247,0) 0%, rgba(251,250,247,0.9) 58%); }
.dk-pic-foot b { display:block; font-size:16px; font-weight:400; line-height:1.25; letter-spacing:-0.01em; }
.dk-pic-foot small { display:block; font-size:13px; line-height:1.3; color:rgba(20,19,15,0.62); }
.dk-pic:hover .dk-go { transform:translate(2px,-2px); }
.dk :is(.dk-pic, .dk-piece):focus-visible { outline:2px solid #F2D766; outline-offset:2px; }

/* my writing, right there in the menu */
.dk-writing { flex:none; padding:6px 6px 10px; animation:dk-in 420ms 60ms cubic-bezier(.16,.84,.24,1) backwards; }
.dk-piece { display:flex; align-items:center; gap:12px; height:54px; padding:0 10px 0 8px; border-radius:16px; text-decoration:none; color:#14130f; cursor:inherit; transition:background 200ms; }
.dk-piece:hover { background:rgba(20,19,15,0.045); }
.dk-piece img { flex:none; width:56px; height:42px; border-radius:10px; object-fit:cover; }
.dk-piece b { display:block; font-size:14.5px; font-weight:400; line-height:1.2; letter-spacing:-0.01em; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
.dk-piece small { display:block; font-size:12.5px; line-height:1.3; color:rgba(20,19,15,0.6); }

/* the achievements film strip: no box, just the photos rolling past on the
   page itself, blurring and fading out on all sides, my name set under them */
.dk-reel { all:unset; position:absolute; inset:0; container-type:size; cursor:inherit; color:#fff; animation:dk-in 460ms 100ms cubic-bezier(.16,.84,.24,1) backwards; }
.dk-reel:focus-visible { outline:2px solid #F2D766; outline-offset:2px; border-radius:20px; }
.dk-reel .bl-reel { --h:calc(100cqh - 96px); position:absolute; left:0; right:0; top:0; height:calc(var(--h) + 34px);
  -webkit-mask-image:linear-gradient(90deg, transparent 0%, #000 26%, #000 74%, transparent 100%); mask-image:linear-gradient(90deg, transparent 0%, #000 26%, #000 74%, transparent 100%); }
.dk-reel .bl-reel::before { display:none; }
.dk-reel .bl-reel::after { content:""; position:absolute; z-index:2; left:0; right:0; top:0; height:var(--h); -webkit-backdrop-filter:blur(6px); backdrop-filter:blur(6px);
  -webkit-mask-image:radial-gradient(closest-side, transparent 58%, #000 100%), linear-gradient(180deg, #000 66%, transparent 94%); mask-image:radial-gradient(closest-side, transparent 58%, #000 100%), linear-gradient(180deg, #000 66%, transparent 94%); -webkit-mask-composite:source-in; mask-composite:intersect; }
.dk-reel .bl-reel-num { display:none; }
.dk-reel .bl-reel-img { padding:0 4px; -webkit-mask-image:linear-gradient(180deg, transparent 0%, #000 20%, #000 80%, transparent 100%); mask-image:linear-gradient(180deg, transparent 0%, #000 20%, #000 80%, transparent 100%); }
.dk-reel .bl-reel-cap { display:block; padding:3px 6px 0; font-size:11.5px; font-weight:400; line-height:1.2; text-align:center; text-transform:none; letter-spacing:0; color:rgba(255,255,255,0.9); }
.dk-reel .bl-reel-cap b { font-weight:400; color:rgba(255,255,255,0.62); }
.dk-name { position:absolute; left:0; right:0; bottom:2px; text-align:center; }
.dk-name b { display:block; font-size:25px; font-weight:300; line-height:1.15; letter-spacing:-0.035em; }
.dk-name small { display:block; margin-top:3px; font-size:13px; line-height:1.3; color:rgba(255,255,255,0.7); }

/* the way to career and skills: a white pill */
.dk-career { all:unset; flex:none; box-sizing:border-box; display:flex; align-items:center; gap:12px; height:54px; padding:0 20px 0 7px; border-radius:99px; cursor:inherit; background:#fff; color:#14130f; font-size:15.5px; letter-spacing:-0.01em; animation:dk-in 460ms 220ms cubic-bezier(.16,.84,.24,1) backwards; }
.dk-career:focus-visible { outline:2px solid #F2D766; outline-offset:2px; }
.dk-career .dk-ico { width:40px; height:40px; background:#000; box-shadow:none; }
.dk .dk-career .dk-go { padding:0; margin-right:0; color:#14130f; box-shadow:none; }
.dk-career:hover .dk-go { transform:translate(2px,-2px); }

/* ---- the glass ---- one layer, the toggle's own: smoked, with a hairline edge */
.dk-list, .dk-tile, .dk-best { position:relative; overflow:hidden; border-radius:28px; color:#fff; background:rgba(58,57,54,0.92); box-shadow:inset 0 0 0 1px rgba(255,255,255,0.1); }
.dk-writing { padding:6px 6px 10px; }
.dk[data-view="about"] { --gap:12px; }
.dk[data-view="work"] { --pic:clamp(140px, calc(100vh - 502px), 320px); }

/* tools and skills, centred either side of a hairline; the wins read from the left */
.dk-best { flex:none; display:grid; grid-template-columns:1fr 1fr; animation:dk-in 460ms 160ms cubic-bezier(.16,.84,.24,1) backwards; }
.dk-best > div { padding:22px 8px 18px; text-align:center; }
.dk-best > div + div { background:linear-gradient(rgba(255,255,255,0.16), rgba(255,255,255,0.16)) no-repeat 0 24px / 1px calc(100% - 44px); }
.dk-best h2 { margin:0 0 9px; font-size:12px; font-weight:400; line-height:1.2; color:#F2D766; }
.dk-best ul { list-style:none; margin:0; padding:0; }
.dk-best li { font-size:15px; font-weight:300; line-height:1.62; letter-spacing:-0.01em; }
.dk-best footer { grid-column:1 / -1; margin:0 22px; padding:15px 0 20px; border-top:1px solid rgba(255,255,255,0.14); }
.dk-best p { margin:0; font-size:13.5px; font-weight:300; line-height:1.6; letter-spacing:-0.005em; color:rgba(255,255,255,0.72); }
.dk-best p b { font-weight:400; color:#fff; }
.dk-row, .dk-pic, .dk-piece { color:#fff; }
.dk-row:hover, .dk-piece:hover { background:rgba(255,255,255,0.09); }
.dk .dk-row[aria-current] { background:#f4f2ee; color:#17150f; }
.dk-row[aria-current] .dk-ico { background:#000; }
.dk-ico { background:rgba(8,8,8,0.6); box-shadow:inset 0 0 0 1px rgba(255,255,255,0.16); }
.dk-count { color:rgba(255,255,255,0.8); }
.dk-pic-foot { background:none; }
.dk :is(.dk-pic-foot, .dk-piece) small { color:rgba(255,255,255,0.88); }
.dk-go { box-sizing:content-box; padding:7px; margin-right:-6px; border-radius:50%; color:#fff; box-shadow:inset 0 0 0 1px rgba(255,255,255,0.34); }

/* on About me my range waits off to the right, where the last screen comes
   up, and slides across onto the picture box */
.dk-range { display:flex; flex-direction:column; padding:14px 16px 10px; transition:transform 820ms cubic-bezier(.3,.9,.25,1), opacity 260ms, visibility 0s; }
.dk-range h2 { margin:0; font-size:16px; font-weight:400; letter-spacing:-0.01em; }
.dk-reel { transition:opacity 260ms, visibility 0s; }
.dk[data-joined="true"] .dk-reel { opacity:0; visibility:hidden; transition:opacity 260ms, visibility 0s 260ms; }
.dk[data-joined="false"] .dk-range { opacity:0; visibility:hidden; transform:translate(calc(100vw - var(--dw) - 42px), 40px); transition:transform 620ms cubic-bezier(.5,0,.6,.3), opacity 260ms 300ms, visibility 0s 620ms; }
.dk-talk { flex:none; height:var(--talk); }

/* my range, on the light tile */
.dk-range .bl-bento-range { flex:1; min-height:0; display:flex; flex-direction:column; align-items:center; gap:4px; padding:0; }
.dk-range .bl-bento-range .bl-radar { flex:1 1 0; min-height:0; width:100%; max-width:100%; height:auto; max-height:none; margin:0; }
.bl-site .dk-range .bl-profile-note { flex:none; height:auto; min-height:2.7em; margin:0; font-family:${SANS}; font-size:13.5px; font-weight:300; line-height:1.35; text-align:center; text-wrap:balance; color:rgba(255,255,255,0.8); }
.bl-site .dk-range .bl-profile-note-axis { display:inline; margin-right:0.4em; color:#fff; font-weight:500; }
.bl-site .dk-range .bl-radar-ring { stroke:rgba(255,255,255,0.26); opacity:1; }
.bl-site .dk-range .bl-radar-spoke { stroke:rgba(255,255,255,0.34); }
.bl-site .dk-range .bl-radar-shape { fill:rgba(242,215,102,0.42); filter:none; }
.bl-site .dk-range .bl-radar-shape-line { stroke:#F2D766; stroke-width:1.5; filter:none; }
.bl-site .dk-range .bl-radar-core { fill:#F2D766; stroke:rgba(80,55,0,0.6); stroke-width:1; }
.bl-site .dk-range .bl-radar-glyph > * { fill:url(#bl-metal); stroke:rgba(18,18,16,0.45); stroke-width:1; }
.bl-site .dk-range .bl-radar-node[data-on="true"] .bl-radar-glyph > * { fill:#141413; stroke:#141413; }
.bl-site .dk-range .bl-radar-idx { fill:#141413; font-size:9px; }
.bl-site .dk-range .bl-radar-node[data-on="true"] .bl-radar-idx { fill:#F2D766; }
.bl-site .dk-range .bl-radar-label { fill:rgba(255,255,255,0.88); font-size:13px; }

/* short windows */
@media (max-height:690px) { .dk { --row:40px; } .dk[data-view="about"] { --gap:9px; --pic:clamp(150px, calc(100vh - 444px), 230px); } .dk[data-view="work"] { --pic:clamp(120px, calc(100vh - 468px), 200px); }
  .dk-best > div { padding:15px 8px 12px; } .dk-best > div + div { background-position:0 16px; background-size:1px calc(100% - 30px); } .dk-best h2 { margin-bottom:6px; } .dk-best li { font-size:14px; line-height:1.55; } .dk-best footer { padding:11px 0 14px; } .dk-career { height:48px; } .dk-career .dk-ico { width:34px; height:34px; } .dk-piece { height:46px; } .dk-piece img { width:48px; height:36px; } }

/* the contact: its own pill in a rim of liquid glass, closed up a little so
   both lines read in full at the menu's width */
.dk-talk .bl-lq.bl-navc { width:100%; height:100%; }
.dk-talk .bl-navc-body { gap:4px; padding:0 7px 0 6px; }
.dk-talk .bl-navc-talk { gap:8px; }
.dk-talk .bl-navc-lamp { width:32px; height:32px; }
.dk-talk .bl-navc-icons { gap:3px; }
.dk-talk .bl-navc-ico { width:32px; height:32px; }
.dk-talk .bl-navc-label { font-size:12px; }
.dk-talk .bl-navc-sub { color:rgba(20,19,15,0.82); }

/* ---- the gradient ---- */
.dk-sky { position:absolute; inset:0; z-index:-1; overflow:hidden; pointer-events:none; background:#0b0b0b; }
.dk-lift { position:absolute; inset:0; transition:transform 900ms cubic-bezier(.3,.8,.25,1); }
.dk-sky[data-place="work"] .dk-lift { transform:translateY(-30%); }
.dk-sky[data-place="case"] .dk-lift { transform:translateY(14%); }
.dk-sky[data-place="last"] .dk-lift { transform:translateY(-62%); }
.dk-fall { position:absolute; left:0; right:0; top:0; height:300%; background:
  radial-gradient(52% 7% at 66% 35%, rgba(255,214,102,0.62), rgba(255,206,96,0.3) 45%, rgba(255,200,90,0) 100%),
  linear-gradient(180deg, #0b0b0b 0%, #0d0d0c 14%, #171513 19%, #2c2723 23.5%, #554b42 27.5%, #93857a 30.5%, #ccc1b3 33.3%, #e8e2d7 36.5%, #efece4 41%, #efece4 100%); }
.dk-sky::after { content:""; position:absolute; inset:0; opacity:0.1; mix-blend-mode:overlay;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E"); }

@media (min-width:1081px) {
  .bl-site .bl-stage[data-dock] { --side:332px; padding:0; background:#0b0b0b; isolation:isolate; }
  .bl-stage[data-dock] .bl-art { display:none; }
  .bl-site .bl-stage[data-dock] .bl-main { background:transparent; border-radius:0; }
  .bl-stage[data-dock]:not([data-dock="case"]) .bl-music.bl-music-by-float { right:14px; }

  /* My work, beside the menu */
  .bl-stage[data-dock="work"] .bl-main { margin-left:var(--side); }
  .bl-stage[data-dock="work"] .bl-main > .bl-scroll { --bl-fg:#14130f; --bl-fg2:rgba(20,19,15,0.7); --bl-fg3:rgba(20,19,15,0.62); }
  .dk-head { box-sizing:border-box; padding:clamp(18px, 2.8vh, 32px) 88px 0 14px; font-family:${SANS}; color:#f7f7f4; }
  .dk-head h1 { margin:0; font-size:clamp(24px, min(4.4vh, 1.98vw), 46px); font-weight:300; line-height:1.12; letter-spacing:-0.03em; text-wrap:balance; }
  .dk-head p { margin:10px 0 0; font-size:clamp(15px, calc(0.3vw + 11px), 18px); font-weight:300; line-height:1.4; color:rgba(247,247,244,0.74); }
  .dk-head .bl-head-mark { all:unset; color:#F2D766; cursor:inherit; }
  .dk-head button.bl-head-mark:hover { text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:0.14em; }
  .dk-head button.bl-head-mark:focus-visible { outline:2px solid #f7f7f4; outline-offset:4px; border-radius:6px; }
  .bl-stage[data-dock="work"] .dk-head { padding-left:14px; }
  .bl-stage[data-dock="work"][data-night] .bl-music.bl-music-by-float { right:356px; }

  /* the bento: two rows to a screen, on the menu's own grid, each picture
     carrying its name */
  .bl-stage[data-dock="work"] .bl-workrow { grid-template-columns:repeat(12, minmax(0,1fr)); grid-auto-rows:var(--rowh, 300px); grid-auto-flow:dense; gap:6px; padding:18px 0 14px; align-items:stretch; }
  .bl-stage[data-dock="work"] .bl-workrow > * { grid-column:span 6; position:relative; min-width:0; min-height:0; height:100%; }
  .bl-workrow[data-cat="tool"] > :is(:nth-child(1), :nth-child(4)) { grid-column:span 7 !important; }
  .bl-workrow[data-cat="tool"] > :is(:nth-child(2), :nth-child(3)) { grid-column:span 5 !important; }
  .bl-workrow[data-cat="site"] > :is(:nth-child(1), :nth-child(7)) { grid-column:span 7 !important; }
  .bl-workrow[data-cat="site"] > :is(:nth-child(2), :nth-child(6)) { grid-column:span 5 !important; }
  .bl-workrow[data-cat="site"] > :is(:nth-child(3), :nth-child(4), :nth-child(5)) { grid-column:span 4 !important; }
  .bl-workrow[data-cat="game"] > :nth-child(1) { grid-column:span 7 !important; grid-row:span 2; }
  .bl-workrow[data-cat="game"] > :nth-child(n+2) { grid-column:span 5 !important; }
  .bl-workrow[data-cat="articles"] > * { grid-row:span 2; }
  .bl-workrow[data-cat="articles"] > :nth-child(1) { grid-column:span 7 !important; }
  .bl-workrow[data-cat="articles"] > :nth-child(2) { grid-column:span 5 !important; }
  .bl-stage[data-dock="work"] .bl-workrow .bl-card { height:100%; aspect-ratio:auto; border-radius:24px; }
  .bl-stage[data-dock="work"] .bl-cardx:hover > .bl-card { transform:none; }
  .bl-stage[data-dock="work"] .bl-card-scrim { background:linear-gradient(180deg, rgba(0,0,0,0.12) 0%, rgba(0,0,0,0) 34%, rgba(0,0,0,0.3) 58%, rgba(0,0,0,0.72) 82%, rgba(0,0,0,0.9) 100%); }
  .bl-stage[data-dock="work"] .bl-card-tags { left:18px; bottom:52px; }
  .bl-stage[data-dock="work"] .bl-card-go { transform-origin:100% 0; scale:0.82; }
  .bl-stage[data-dock="work"] .bl-cardx > .bl-card-foot { position:absolute; left:20px; right:20px; bottom:16px; padding:0; margin:0; pointer-events:none; }
  .bl-stage[data-dock="work"] .bl-cardx .bl-card-name { font-size:clamp(20px, calc(0.5vw + 13px), 28px); }
  .bl-stage[data-dock="work"] .bl-card-sector { color:rgba(247,247,244,0.78); }
  .bl-stage[data-dock="work"] .bl-cardx:focus-visible > .bl-card { outline:2px solid #F2D766; outline-offset:-4px; }
  .bl-stage[data-dock="work"] .bl-workcol-article { overflow:hidden; border-radius:24px; background:#141414; }
  .bl-stage[data-dock="work"] .bl-workcol-article > :first-child { position:absolute; inset:0; width:100%; height:100%; aspect-ratio:auto; border-radius:0; }
  .bl-stage[data-dock="work"] .bl-workcol-article::after { content:""; position:absolute; inset:0; background:linear-gradient(180deg, rgba(0,0,0,0) 50%, rgba(0,0,0,0.76) 82%, rgba(0,0,0,0.92) 100%); }
  .bl-stage[data-dock="work"] .bl-workcol-article-body { position:absolute; z-index:1; left:20px; right:20px; bottom:16px; padding:0; }
  .bl-stage[data-dock="work"] .bl-workcol-article-title { font-size:clamp(20px, calc(0.5vw + 13px), 28px); line-height:1.15; letter-spacing:-0.02em; color:#f7f7f4; }
  .bl-stage[data-dock="work"] .bl-workcol-article-date { color:rgba(247,247,244,0.78); }

  /* the testimonials and the silver résumé in their own pill, on the right */
  .bl-stage[data-dock="work"] .bl-sidecol { margin:6px 6px 6px -2px; animation:dk-in 520ms 120ms cubic-bezier(.16,.84,.24,1) backwards; }

  /* About me, beside the menu: the story runs on the gradient itself */
  .bl-stage[data-dock="about"] .bl-story-area { left:var(--side); background:none; -webkit-backdrop-filter:none; backdrop-filter:none; box-shadow:none; border-radius:0; }
  .bl-stage[data-dock="about"] .bl-story { --card-w0:40vw; }
  /* the first screen: my bio, then the numbers under it */
  .bl-stage[data-dock="about"] .bl-bio { width:min(100% - 2 * clamp(28px, 4vw, 90px), 1480px); grid-template-columns:minmax(0, 1fr); padding-bottom:clamp(84px, 13.5vh, 150px); }
  .bl-stage[data-dock="about"] .bl-bio-head { font-size:clamp(36px, min(9.6vh, 4.7vw), 104px); line-height:1.05; }
  .bl-stage[data-dock="about"] .bl-bio-line { margin-top:clamp(16px, 3vh, 34px); max-width:44em; }
  .bl-stage[data-dock="about"] .bl-bio-stats { grid-column:1; grid-row:auto; align-self:start; margin-top:clamp(26px, 6.4vh, 76px); display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); column-gap:clamp(18px, 2vw, 40px); }
  .bl-stage[data-dock="about"] .bl-bio-stats li, .bl-stage[data-dock="about"] .bl-bio-stats li:last-child { border-bottom:0; border-top-color:rgba(247,247,244,0.26); }
  .bl-stage[data-dock="about"] .bl-bio-stats a { position:relative; display:block; height:100%; padding:clamp(12px, 2vh, 22px) 0 0; }
  .bl-stage[data-dock="about"] .bl-bio-num { display:block; margin-bottom:clamp(8px, 1.5vh, 16px); font-size:clamp(38px, min(7.4vh, 3.6vw), 80px); }
  .bl-stage[data-dock="about"] .bl-bio-stats svg { position:absolute; right:0; top:clamp(14px, 2.2vh, 24px); }
  .bl-stage[data-dock="about"] .bl-bio-cue { color:#14130f; font-weight:400; }
  .bl-stage[data-dock="about"] .bl-bio-cue::after { background:linear-gradient(#14130f, #14130f) no-repeat 0 0 / 1px 12px, rgba(20,19,15,0.25); }
  .bl-stage[data-dock="about"] :is(.bl-story-widgets, .bl-spread-photo) { background:none; }

  /* its last screen: the same blocks as the menu, on the same grid */
  .bl-stage[data-dock="about"] .bl-wpanel { left:var(--side); right:14px; top:14px; bottom:14px; padding:0; gap:6px; overflow:visible;
    grid-template-columns:minmax(0, 0.42fr) minmax(0, 1fr); grid-template-rows:minmax(0, 1fr) auto; background:none; -webkit-backdrop-filter:none; backdrop-filter:none; box-shadow:none; color:#14130f; }
  .bl-stage[data-dock="about"] .bl-wgroup { box-sizing:border-box; padding:clamp(20px, 3.2vh, 34px) clamp(20px, 1.8vw, 34px); border:0; border-radius:24px; background:#fbfaf7; }
  .bl-stage[data-dock="about"] .bl-wgroup-career::after { display:none; }
  .bl-stage[data-dock="about"] .bl-wsec-head small { display:none; }
  .bl-stage[data-dock="about"] .bl-wsec-head h3 { font-size:clamp(22px, calc(0.6vw + 13px), 30px); font-weight:300; letter-spacing:-0.03em; color:inherit; }
  .bl-stage[data-dock="about"] :is(.bl-wrole, .bl-wskillgrid dt) { font-size:clamp(15px, calc(0.2vw + 12px), 18px); font-weight:400; color:#14130f; }
  .bl-stage[data-dock="about"] :is(.bl-wmeta dd, .bl-wmeta dt, .bl-wskillgrid dd) { font-size:clamp(13px, calc(0.15vw + 10.9px), 15px); color:rgba(20,19,15,0.62); }
  .bl-stage[data-dock="about"] .bl-wmeta dt { display:none; }
  .bl-stage[data-dock="about"] .bl-wmeta.bl-wmeta-line { justify-content:space-between; }
  .bl-stage[data-dock="about"] :is(.bl-wcell, .bl-wskillgrid > div) { border-color:rgba(20,19,15,0.12); }
  .bl-stage[data-dock="about"] .bl-wcells { flex:1; min-height:0; border:0; justify-content:space-between; }
  .bl-stage[data-dock="about"] .bl-wgroup-skills { justify-content:flex-start; }
  /* the numbers: four circles in a row, touching */
  .dk-nums { margin-top:auto !important; --d:clamp(112px, min(17.5vh, 9.4vw), 190px); list-style:none; margin:0; padding:0; display:flex; font-family:${SANS}; }
  .dk-nums li { box-sizing:border-box; width:var(--d); height:var(--d); padding:0 calc(var(--d) * 0.12); border-radius:50%; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; background:#edebe5; }
  .dk-nums li:nth-child(2) { background:#F2D766; }
  .dk-nums strong { font-size:calc(var(--d) * 0.25); font-weight:300; line-height:1; letter-spacing:-0.04em; }
  .dk-nums span { margin-top:5px; font-size:max(11.5px, calc(var(--d) * 0.095)); line-height:1.2; text-wrap:balance; }
  .dk-nums small { margin-top:4px; font-size:max(11px, calc(var(--d) * 0.085)); color:rgba(20,19,15,0.62); }
  .bl-stage[data-dock="about"] .bl-proud-dots button::before { background:rgba(20,19,15,0.36); }
  .bl-stage[data-dock="about"] .bl-proud-dots button[data-on="true"]::before { background:#14130f; box-shadow:none; }
  .bl-stage[data-dock="about"] .dk[data-joined="true"] ~ .bl-music.bl-music-by-float { top:26px; right:28px; width:44px; height:44px; background:#edebe5; box-shadow:none; }
  .bl-stage[data-dock="about"] .bl-wgroup-how { justify-content:flex-start; background:#161614; color:#f7f7f4; }
  .bl-stage[data-dock="about"] .bl-whow li { border:0; padding:0; }
  .bl-stage[data-dock="about"] .bl-whow-n { display:none; }
  .bl-stage[data-dock="about"] .bl-whow h4 { font-size:clamp(15px, calc(0.2vw + 12px), 18px); font-weight:400; }
  .bl-stage[data-dock="about"] .bl-whow p { font-size:clamp(13px, calc(0.15vw + 10.9px), 15px); line-height:1.45; color:rgba(247,247,244,0.68); }
}
/* laptop heights: the whole pill, silver widget included, fits without
   scrolling; the disc takes whatever room the words leave */
@media (min-width:1081px) and (max-height:1009px) {
  .bl-stage[data-dock="work"] .bl-sidepill { gap:14px; padding-bottom:12px; overflow:hidden; }
  .bl-stage[data-dock="work"] .bl-sidepill .bl-profile-video { flex:none; width:clamp(150px, calc(100vh - 526px), 296px); }
  .bl-stage[data-dock="work"] .bl-sidepill-tm { flex:none; }
  .bl-stage[data-dock="work"] .bl-sidepill-tm .bl-tm-label { margin-bottom:10px; }
  .bl-stage[data-dock="work"] .bl-sidepill-tm .bl-tm-mark { display:none; }
  .bl-stage[data-dock="work"] .bl-sidepill-tm .bl-tm-quote { font-size:13.5px; line-height:1.42; }
  .bl-stage[data-dock="work"] .bl-sidepill-tm .bl-tm-nav { margin-top:8px; }
  .bl-stage[data-dock="work"] .bl-sidepill .bl-sk.bl-resume { flex:none; margin-top:auto; padding:44px 46px 46px; }
  /* shorter silver: the dome on top, and a base cut to the pill's own curve */
  .bl-stage[data-dock="work"] .bl-sidepill .bl-sk-metal { top:10px; bottom:-8px; border-radius:50% 50% 0 0 / 40px 40px 0 0; clip-path:circle(154px at 50% calc(100% - 154px)); }
}
@media (min-width:1081px) and (max-height:675px) {
  .bl-stage[data-dock="work"] .bl-sidepill { gap:10px; }
  .bl-stage[data-dock="work"] .bl-sidepill-tm .bl-tm-label { display:none; }
  .bl-stage[data-dock="work"] .bl-sidepill-tm .bl-tm-quote { font-size:13px; line-height:1.36; }
  .bl-stage[data-dock="work"] .bl-sidepill .bl-sk.bl-resume { padding:30px 46px 40px; }
}
/* narrower laptops: fewer cards to a row beside the pill */
@media (min-width:1081px) and (max-width:1290px) { .bl-stage[data-dock="work"] .bl-workrow > *:nth-child(n) { grid-column:span 6 !important; grid-row:auto; } .bl-stage[data-dock="work"] .bl-workrow > :nth-child(odd):last-child { grid-column:span 12 !important; } .bl-stage[data-dock="work"] .dk-head { padding-right:84px; } }
@media (min-width:1081px) and (max-width:1190px) { .bl-stage[data-dock="work"] .bl-workrow > *:nth-child(n) { grid-column:span 12 !important; } }
@media (min-width:1081px) and (max-height:705px) { .dk-nums { display:none; } }
@media (prefers-reduced-motion:reduce) { .dk *, .dk-lift { animation:none !important; transition:none !important; } }
`;
