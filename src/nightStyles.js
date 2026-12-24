/* One look for the whole site: the About page's dark glass over the film,
   carried onto My work and the opening of a case study (projects marked
   `night: true`), whose long read then slides up over it on a light page.
   The same three type sizes, hairlines and yellow as the About page's first
   screen. Loaded after the site's own styles. */
const SANS = "'Neue Haas Grotesk Display Pro', 'Inter Tight', 'Helvetica Neue', Arial, sans-serif";

export const NIGHT_CSS = `
/* the film and the glass over it, behind everything */
.bl-site .bl-stage[data-night="true"] { background:#0b0b0c; isolation:isolate; }
.bl-stage[data-night="true"] .bl-art { display:none; }
.bl-dusk { position:absolute; inset:0; z-index:-1; overflow:hidden; pointer-events:none; background:#0b0b0c; }
.bl-dusk canvas { position:absolute; inset:0; width:100%; height:100%; opacity:0; transition:opacity 600ms ease; }
.bl-dusk canvas[data-ready="true"] { opacity:0.8; }
.bl-dusk::after { content:""; position:absolute; inset:0;
  background:radial-gradient(75% 60% at 50% 52%, rgba(120,126,138,0.16) 0%, rgba(60,63,70,0.08) 55%, rgba(0,0,0,0) 100%),
    linear-gradient(180deg, rgba(12,12,14,0.66) 0%, rgba(12,12,14,0.58) 60%, rgba(12,12,14,0.7) 100%); }
.bl-site .bl-stage[data-night="true"] .bl-main { background:transparent; }
.bl-stage[data-night="true"] .bl-main > .bl-scroll {
  --bl-fg:#f7f7f4; --bl-fg2:rgba(247,247,244,0.7); --bl-fg3:rgba(247,247,244,0.6); --bl-fg4:rgba(247,247,244,0.24);
  --bl-line:rgba(247,247,244,0.14); --bl-line-up:rgba(247,247,244,0.26); --bl-card:#17171a; }
.bl-stage[data-night="true"] .bl-topnav-btn[data-on="false"] { opacity:0.86; }

/* ---- My work ---- */
/* the four kinds of work keep their centred headings; the icon's
   black disc gets a fine edge, to show on the dark */
.bl-stage[data-night="true"] .bl-workcol-ico { background:#000; box-shadow:0 0 0 1px rgba(247,247,244,0.3), inset 0 1px 0 rgba(255,255,255,0.2); }
.bl-stage[data-night="true"] .bl-workcol-head:focus-visible { outline:2px solid #f7f7f4; outline-offset:4px; border-radius:8px; }
.bl-stage[data-night="true"] .bl-cardx .bl-card-name { font-family:${SANS}; color:#f7f7f4; font-size:clamp(20px, calc(0.6vw + 12px), 28px); font-weight:300; letter-spacing:-0.02em; text-transform:none; }
.bl-stage[data-night="true"] .bl-cardx > .bl-card-foot { padding:0 4px; }
.bl-stage[data-night="true"] .bl-card-sector { font-size:14px; font-weight:300; letter-spacing:-0.005em; text-transform:none; color:rgba(247,247,244,0.62); }
.bl-stage[data-night="true"] .bl-cardx:focus-visible > .bl-card { outline-color:#f7f7f4; }
.bl-stage[data-night="true"] .bl-workcol-article-title { font-size:17px; font-weight:300; letter-spacing:-0.01em; }
.bl-stage[data-night="true"] .bl-workcol-article-date { font-size:14px; font-weight:300; }
/* phones and tablets: the page's heading and the names on the cards */
.bl-stage[data-night="true"] .bl-band-head { border-bottom:0; }
.bl-stage[data-night="true"] .bl-band-head h1 { font-weight:300 !important; letter-spacing:-0.03em !important; line-height:1.12 !important; }
.bl-stage[data-night="true"] .bl-band-head .bl-head-mark { font-family:inherit; font-size:inherit; font-weight:inherit; letter-spacing:inherit; word-spacing:inherit; text-transform:none; color:#F2D766; }
.bl-stage[data-night="true"] .bl-grid .bl-card-name { font-family:${SANS}; font-size:28px; font-weight:300; letter-spacing:-0.025em; text-transform:none; }
/* the testimonials capsule: plain dark glass, no rim around it. The sheen on
   the contact above holds still: moving, it repaints the column every frame */
.bl-stage[data-night="true"] .bl-sidecol .bl-lq { background:rgba(255,255,255,0.05); }
.bl-stage[data-night="true"] .bl-sidecol .bl-lq::before { animation:none; }
.bl-stage[data-night="true"] .bl-sidecol .bl-sidepill-rim { background:none; box-shadow:none; }
.bl-stage[data-night="true"] .bl-sidecol .bl-sidepill-rim::before, .bl-stage[data-night="true"] .bl-sidecol .bl-sidepill-rim::after { display:none; }
/* the lines over the silver foot, as faint on the dark as they were on the light */
.bl-stage[data-night="true"] .bl-sidecol .bl-sk-arcs { border-top-color:rgba(255,255,255,0.09); }
.bl-stage[data-night="true"] .bl-sidecol .bl-sk-arcs::before { border-top-color:rgba(255,255,255,0.06); }
.bl-site .bl-stage[data-night="true"] .bl-sidecol .bl-sidepill {
  /* no blur of its own: a second one over a second film halves the page's frame rate */
  background:linear-gradient(180deg, #222225 0%, #131315 100%); -webkit-backdrop-filter:none; backdrop-filter:none;
  box-shadow:inset 0 1px 0 rgba(255,255,255,0.2), inset 0 0 0 1px rgba(255,255,255,0.08); }
.bl-stage[data-night="true"] .bl-sidecol .bl-sidepill-wrap { box-shadow:none; }
.bl-site .bl-stage[data-night="true"] .bl-sidecol .bl-tm-label { color:rgba(247,247,244,0.7); }
.bl-site .bl-stage[data-night="true"] .bl-sidecol .bl-tm-mark { color:#F2D766; }
.bl-site .bl-stage[data-night="true"] .bl-sidecol .bl-tm-quote { color:rgba(247,247,244,0.92); }
.bl-site .bl-stage[data-night="true"] .bl-sidecol .bl-tm-name { color:#f7f7f4; }
.bl-site .bl-stage[data-night="true"] .bl-sidecol .bl-tm-role { color:rgba(247,247,244,0.62); }
.bl-site .bl-stage[data-night="true"] .bl-sidecol .bl-tm-arrow { color:#f7f7f4; border-color:rgba(247,247,244,0.3); }
.bl-site .bl-stage[data-night="true"] .bl-sidecol .bl-tm-arrow:hover { background:rgba(247,247,244,0.1); }
.bl-site .bl-stage[data-night="true"] .bl-sidecol .bl-tm-dots button { background:rgba(247,247,244,0.26); }
.bl-site .bl-stage[data-night="true"] .bl-sidecol .bl-tm-dots button[data-on="true"] { background:#F2D766; }

/* phones and tablets: articles are the same cards as brands and games */
@media (max-width:1080px) {
  .bl-stage[data-night="true"] .bl-wr-grid { grid-template-columns:repeat(2, minmax(0,1fr)); gap:12px; margin-inline:-2px; align-items:start; }
  .bl-stage[data-night="true"] .bl-wr-row { display:flex; flex-direction:column; align-items:stretch; gap:0; padding:0; border:0; }
  .bl-stage[data-night="true"] :is(.bl-wr-feat-media, .bl-wr-row-media) { flex:none; height:auto; aspect-ratio:30 / 34; border-radius:52px; }
  .bl-stage[data-night="true"] :is(.bl-wr-feat-media, .bl-wr-row-media) img { object-fit:cover; }
  .bl-stage[data-night="true"] :is(.bl-wr-feat-body, .bl-wr-row-body) { align-self:stretch; margin-top:16px; gap:8px; }
  .bl-stage[data-night="true"] :is(.bl-wr-feat-title, .bl-wr-row-title) { font-size:24px; }
}
@media (max-width:600px) { .bl-stage[data-night="true"] .bl-wr-grid { grid-template-columns:minmax(0,1fr); gap:32px; } }

/* ---- a case study's opening ---- */
/* edge to edge, the site's own menu floating over it as on About me. The
   menu slips away while reading down and returns on the way up */
.bl-site[data-theme] .bl-stage[data-ca="true"] { padding:0; }
.bl-stage[data-ca="true"] .bl-main { border-radius:0; }
.bl-stage[data-ca="true"] .bl-main > .bl-scroll { visibility:hidden; }
.bl-stage[data-ca="true"] .bl-main > .bl-scroll * { visibility:hidden; }
.bl-stage[data-ca="true"] .bl-topbar { position:absolute; top:12px; left:0; right:0; z-index:20; padding-left:34px; padding-right:24px; border:0; pointer-events:none; }
.bl-stage[data-ca="true"] .bl-topbar > * { pointer-events:auto; }
.bl-stage[data-ca="true"] :is(.bl-topbar, .dk, .bl-navc-float, .bl-music-by-float) { transition:translate 420ms cubic-bezier(.22,.72,.24,1), visibility 0s; }
.bl-stage[data-ca="true"][data-bar="away"] :is(.bl-topbar, .dk, .bl-navc-float, .bl-music-by-float) { translate:0 -110px; visibility:hidden; transition:translate 420ms cubic-bezier(.22,.72,.24,1), visibility 0s 420ms; }
.bl-ca[data-night="true"] { background:transparent; animation:none; }
.bl-ca[data-night="true"] .bl-ca-scroll { background:transparent; scrollbar-width:none; letter-spacing:0; }
.bl-ca[data-night="true"] .bl-ca-scroll::-webkit-scrollbar { display:none; }
.bl-co { position:sticky; top:var(--stick, 0px); z-index:0; box-sizing:border-box; color:#f7f7f4; font-weight:300;
  padding:0 clamp(24px, 6vw, 120px) clamp(40px, 7vh, 80px); }
.bl-co > * { width:100%; max-width:1480px; margin-left:auto; margin-right:auto; box-sizing:border-box; }
.bl-co-screen { min-height:calc(100dvh - 60px); padding:104px 0 clamp(24px, 4.4vh, 48px); display:grid; grid-template-rows:auto 1fr auto; }
.bl-co-acts { display:flex; justify-content:space-between; align-items:center; margin-left:-12px; margin-right:-12px; }
.bl-co-acts button { display:inline-flex; align-items:center; gap:8px; width:auto; height:40px; padding:0 12px; border:0; border-radius:99px; background:none; box-shadow:none; color:rgba(247,247,244,0.78); font-size:15px; font-weight:300; line-height:1; cursor:pointer; transition:color 160ms ease; }
.bl-co-acts button:hover { color:#F2D766; background:none; }
.bl-co-acts button:focus-visible { outline:2px solid #f7f7f4; outline-offset:-2px; }
.bl-co-acts .bl-share span { display:inline; }
.bl-co-main { display:grid; grid-template-columns:minmax(0, 1.22fr) minmax(0, 1fr); column-gap:clamp(48px, 7.5vw, 150px); align-items:center; padding:clamp(12px, 2.6vh, 32px) 0; }
.bl-co h1 { margin:0; max-width:12.5em; font-size:clamp(32px, min(8.6vh, 4vw), 82px); font-weight:300; line-height:1.08; letter-spacing:-0.035em; word-spacing:0.05em; text-wrap:balance; }
.bl-co h1 em { font-style:normal; letter-spacing:inherit; color:#F2D766; }
.bl-co-brief { margin:clamp(16px, 3.2vh, 34px) 0 0; max-width:33em; font-size:clamp(16px, calc(0.5vw + 9.5px), 21px); line-height:1.5; letter-spacing:-0.005em; text-wrap:pretty; color:rgba(247,247,244,0.78); }
.bl-co-stats { list-style:none; margin:0; padding:0; border-bottom:1px solid rgba(247,247,244,0.16); }
.bl-co-stats li { display:grid; grid-template-columns:clamp(140px, 12.4vw, 220px) minmax(0, 1fr); align-items:center; padding:clamp(9px, 1.8vh, 22px) 0; border-top:1px solid rgba(247,247,244,0.16); }
.bl-co-stats strong { font-size:clamp(34px, min(6.8vh, 3.4vw), 68px); font-weight:300; line-height:1; letter-spacing:-0.045em; white-space:nowrap; }
.bl-co-stats strong * { letter-spacing:inherit; }
.bl-co-stats strong i { font-style:normal; color:#F2D766; margin-left:0.04em; }
.bl-co-stats strong small { font-size:0.42em; letter-spacing:-0.01em; }
.bl-co-stats span { font-size:clamp(15px, calc(0.35vw + 10.5px), 18px); line-height:1.35; text-wrap:balance; color:rgba(247,247,244,0.86); }
.bl-co-facts { display:grid; grid-template-columns:repeat(4, auto); justify-content:space-between; gap:12px 32px; margin:0; }
.bl-co-facts dt { font-size:14px; color:rgba(247,247,244,0.62); }
.bl-co-facts dd { margin:4px 0 0; font-size:clamp(15px, calc(0.35vw + 10.5px), 18px); line-height:1.3; }
.bl-co-pic { margin:0 auto; }
.bl-co-pic img { display:block; width:100%; height:auto; border-radius:28px; box-shadow:0 0 0 1px rgba(255,255,255,0.1), 0 40px 80px -40px rgba(0,0,0,0.8); }
.bl-co h1, .bl-co-brief, .bl-co-stats li, .bl-co-facts, .bl-co-pic, .bl-co-acts { animation:bl-co-up 620ms cubic-bezier(.16,.84,.24,1) backwards; }
.bl-co-brief { animation-delay:90ms; } .bl-co-stats li { animation-delay:calc(var(--i) * 60ms + 120ms); } .bl-co-facts { animation-delay:320ms; } .bl-co-pic { animation-delay:380ms; }
@keyframes bl-co-up { from { opacity:0; transform:translateY(16px); } }

/* ---- the long read: a light page that slides up over the opening ---- */
.bl-ca[data-night="true"] .bl-ca-sheet { position:relative; z-index:1; max-width:none; margin:0; border-radius:28px 28px 0 0; background:#f4f3ef; box-shadow:0 -30px 60px -30px rgba(0,0,0,0.6);
  grid-template-columns:180px minmax(0, 1fr); gap:clamp(48px, 7.5vw, 130px); padding:clamp(56px, 11vh, 112px) max(clamp(24px, 6vw, 120px), calc((100% - 1480px) / 2)) 120px; }
.bl-ca[data-night="true"] .bl-ca-index { top:40px; padding:0; gap:0; background:none; box-shadow:none; border-radius:0; transition:top 420ms cubic-bezier(.22,.72,.24,1); }
.bl-stage[data-ca="true"]:not([data-bar="away"]) .bl-ca[data-night="true"] .bl-ca-index { top:112px; }
.bl-ca[data-night="true"] .bl-ca-index button { gap:0; padding:8px 0 8px 16px; border-radius:0; font-size:15px; font-weight:400; color:rgba(24,24,27,0.62); border-left:1px solid rgba(24,24,27,0.14); }
.bl-ca[data-night="true"] .bl-ca-index button span { display:none; }
.bl-ca[data-night="true"] .bl-ca-index button[data-on="true"] { color:#121210; box-shadow:inset 2px 0 0 #F2D766; border-left-color:#F2D766; }
.bl-ca[data-night="true"] .bl-ca-section { margin-bottom:clamp(88px, 15vh, 150px); padding-top:0; }
.bl-ca[data-night="true"] .bl-ca-section > :not(figure) { max-width:680px; }
.bl-ca[data-night="true"] .bl-ca-eyebrow { gap:0; margin-bottom:16px; font-size:15px; font-weight:400; color:rgba(24,24,27,0.62); }
.bl-ca[data-night="true"] .bl-ca-eyebrow span { display:none; }
.bl-ca[data-night="true"] .bl-ca-section > .bl-ca-title { max-width:20em; margin-bottom:24px; font-size:clamp(28px, calc(1.5vw + 14px), 46px); font-weight:300; line-height:1.14; letter-spacing:-0.028em; text-wrap:balance; }
.bl-ca[data-night="true"] .bl-ca-lede { font-size:clamp(18px, calc(0.4vw + 14px), 22px); font-weight:300; line-height:1.45; letter-spacing:-0.01em; margin-bottom:20px; }
.bl-ca[data-night="true"] .bl-ca-sub { margin-top:52px; font-size:clamp(18px, calc(0.4vw + 14px), 22px); font-weight:400; letter-spacing:-0.01em; }
.bl-ca[data-night="true"] :is(.bl-ca-p, .bl-ca-list, .bl-ca-aside p, .bl-ca-h) { font-size:17px; line-height:1.6; }
.bl-ca[data-night="true"] :is(.bl-ca-p, .bl-ca-list) { color:rgba(24,24,27,0.78); }
.bl-ca[data-night="true"] .bl-ca-h { font-weight:500; }
.bl-ca[data-night="true"] .bl-ca-quote { font-size:clamp(18px, calc(0.4vw + 14px), 22px); font-weight:300; border-left:1px solid #121210; }
.bl-ca[data-night="true"] :is(.bl-ca-quote cite, .bl-ca-fig figcaption, .bl-ca-aside b) { font-size:14px; font-weight:400; color:rgba(24,24,27,0.62); }
.bl-ca[data-night="true"] .bl-ca-aside { padding:20px 0; margin:36px 0; background:none; box-shadow:none; border-radius:0; border-top:1px solid rgba(24,24,27,0.16); border-bottom:1px solid rgba(24,24,27,0.16); }
.bl-ca[data-night="true"] .bl-ca-fig { margin:48px 0 56px; }
.bl-ca[data-night="true"] .bl-ca-fig img { border-radius:20px; }
.bl-ca[data-night="true"] .bl-ca-next { padding-top:28px; border-top-color:rgba(24,24,27,0.16); }
.bl-ca[data-night="true"] .bl-ca-next span { font-size:15px; color:rgba(24,24,27,0.62); }
.bl-ca[data-night="true"] .bl-ca-next strong { font-size:clamp(28px, calc(1.5vw + 14px), 46px); font-weight:300; letter-spacing:-0.028em; }

/* tablets and phones */
@media (max-width:1080px) {
  .bl-stage[data-ca="true"] .bl-topbar { top:6px; padding-left:clamp(14px, 2.7vw, 24px); padding-right:clamp(14px, 2.7vw, 24px); }
  .bl-co { position:relative; top:0; padding-left:22px; padding-right:22px; }
  .bl-co > * { max-width:680px; }
  .bl-co-screen { min-height:0; padding-top:82px; padding-bottom:36px; display:block; }
  .bl-co-main { display:block; }
  .bl-co h1 { margin-top:clamp(12px, 4vh, 56px); font-size:clamp(30px, calc(5vw + 13px), 62px); }
  .bl-co-stats { margin-top:clamp(28px, 5vh, 56px); }
  .bl-co-facts { grid-template-columns:repeat(2, minmax(0, 1fr)); gap:18px 20px; margin-top:28px; }
  .bl-co-pic img { border-radius:18px; }
  .bl-ca[data-night="true"] .bl-ca-sheet { display:block; padding:52px max(22px, calc((100% - 680px) / 2)) 90px; }
  .bl-ca[data-night="true"] .bl-ca-index { display:none; }
  .bl-ca[data-night="true"] .bl-ca-fig { margin:36px 0 40px; }
  .bl-ca[data-night="true"] .bl-ca-fig img { border-radius:14px; }
}
@media (max-width:600px) {
  .bl-co-stats li { grid-template-columns:116px minmax(0, 1fr); }
}
@media (prefers-reduced-motion: reduce) {
  .bl-co *, .bl-stage[data-ca="true"] :is(.bl-topbar, .dk, .bl-navc-float, .bl-music-by-float) { animation:none !important; transition:none !important; }
}
`;
