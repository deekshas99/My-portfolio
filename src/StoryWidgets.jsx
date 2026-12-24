import React, { useEffect, useLayoutEffect, useRef, useState } from "react";

/* What the About page's story builds, on its last scroll: four small widgets
   in one row, all one height, each a different kind of object. Their
   outlines are drawn first (processDrawing.js reads their places from here),
   then they come up inside them. The figure and the knob are 3D models made
   for this page. The two portraits are photographs by Diana Yildirim
   (Unsplash License). Sizes are in --u, so the row scales as one piece; on
   tablets it is two by two, on phones one row, swiped sideways. */

/* one after another, every so often, while they are on screen */
function useTurn(count, every, live) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!live) return undefined;
    const id = setInterval(() => setN((v) => (v + 1) % count), every);
    return () => clearInterval(id);
  }, [count, every, live]);
  return n;
}

const Pill = ({ children, dot, tone = "" }) => <span className={`hw-pill ${tone}`}>{dot && <i />}{children}</span>;

/* 1. the beat: a round board of small lights, bars going up and down */
const CELLS = 25, SHOWN = 1.6; // SHOWN: cells of bezel around the lights
function Beats({ live }) {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current, c = cv.getContext("2d"), S = cv.width, step = S / (CELLS + SHOWN * 2), side = Math.round(step * 0.74), mid = (CELLS - 1) / 2;
    const bars = Array.from({ length: CELLS }, () => 4), peaks = Array.from({ length: CELLS }, () => 0);
    const at0 = (n) => Math.round((n + SHOWN) * step + (step - side) / 2);
    let raf = 0, last = 0;
    const draw = (now) => {
      const t = now / 1000, beat = Math.pow(1 - ((t * 1.8) % 1), 2.2), half = Math.pow(1 - ((t * 0.9 + 0.5) % 1), 3);
      c.clearRect(0, 0, S, S);
      for (let x = 0; x < CELLS; x++) {
        // narrow, uneven bars: each light column has its own ear
        const own = 0.5 + 0.5 * Math.sin(x * 2.4 + t * 3.1) * Math.cos(x * 1.3 - t * 2.2), kick = Math.exp(-Math.pow((x - 5.5) / 2.6, 2)), snare = Math.exp(-Math.pow((x - 18.5) / 2.6, 2));
        const to = 3.4 + own * 4.2 + kick * beat * (5 + 4 * own) + snare * half * (6 + 4 * own);
        bars[x] += (to - bars[x]) * (to > bars[x] ? 0.6 : 0.2);
        peaks[x] = Math.max(bars[x], peaks[x] - 0.16);
        for (let y = 0; y < CELLS; y++) {
          const dx = x - mid, dy = y - mid;
          if (dx * dx + dy * dy > (mid + 0.35) * (mid + 0.35)) continue;
          const up = CELLS - 1 - y, on = Math.min(1, Math.max(0, bars[x] - up)); // the last light of a bar is only partly lit
          const off = 0.13 * Math.min(1, Math.max(0, (y - 8.6) / 3)); // the board fades out behind the words
          const tip = Math.round(peaks[x]) === up && on === 0 ? 0.34 : 0;
          const a = Math.max(on, tip);
          if (a < 1 && off) { c.fillStyle = `rgba(255,255,255,${off})`; c.fillRect(at0(x), at0(y), side, side); }
          if (a) { c.fillStyle = `rgba(${up > 9 ? "255,240,178" : up > 5 ? "248,224,128" : "242,215,102"},${a})`; c.fillRect(at0(x), at0(y), side, side); }
        }
      }
    };
    const frame = (now) => { raf = requestAnimationFrame(frame); if (now - last < 40) return; last = now; draw(now); };
    if (live) raf = requestAnimationFrame(frame); else for (let i = 0; i < 8; i++) draw(5200);
    return () => cancelAnimationFrame(raf);
  }, [live]);
  return (
    <>
      <canvas ref={ref} width={616} height={616} />
      <header><Pill dot tone="is-line">Live</Pill><h3>Evening mix</h3><p>Warm-up set, 108 bpm</p></header>
    </>
  );
}

/* 2. the figure, turning on its own axis in front of a glass lens */
function Idol({ live }) {
  const host = useRef(null), state = useRef({ live });
  useEffect(() => { state.current.live = live; }, [live]);
  useEffect(() => {
    let stop = null, gone = false;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    import("./idol.js").then((m) => { if (!gone) stop = m.mountIdol(host.current, state.current); }).catch(() => {}); // the still picture stays
    return () => { gone = true; stop?.(); };
  }, []);
  return (
    <>
      <i className="hw-lens" />
      <i className="hw-shade" />
      <div className="hw-figure" ref={host}><img src="/hero/idol.webp" alt="" draggable="false" /></div>
      <div className="hw-words">
        <Pill dot tone="is-line">Awake</Pill>
        <h3>Meet Pip</h3>
        <p>A small desk friend who hums while you think.</p>
        <Pill tone="is-light">Say hello</Pill>
      </div>
      <i className="hw-rim" />
    </>
  );
}

/* 3. three circles, one of them always pouring into the next, and a switch
   that goes with it. The plate behind is a triangle with soft corners */
const TOP = [215, 100, 70], RIGHT = [289, 212, 51], LEFT = [141, 212, 51];
const PLATE_AT = [[215, 100, 100], [326, 296, 104], [104, 296, 104]];
const at = ([x, y], r, a) => [x + r * Math.cos(a), y + r * Math.sin(a)];
const PLATE = (() => {
  let d = "";
  PLATE_AT.forEach((a, i) => {
    const b = PLATE_AT[(i + 1) % 3], q = Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.acos((a[2] - b[2]) / Math.hypot(b[0] - a[0], b[1] - a[1]));
    d += `${i ? `A${a[2]} ${a[2]} 0 0 1` : "M"}${at(a, a[2], q)} L${at(b, b[2], q)} `;
  });
  return `${d}A${PLATE_AT[0][2]} ${PLATE_AT[0][2]} 0 0 1 ${d.slice(1).split(" ")[0]}Z`;
})();
/* the neck between two circles, as liquid */
function neck(a, b) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]), [r1, r2] = [a[2], b[2]];
  if (d <= Math.abs(r1 - r2) + 0.5) return "";
  let u1 = 0, u2 = 0;
  if (d < r1 + r2) { u1 = Math.acos((r1 * r1 + d * d - r2 * r2) / (2 * r1 * d)); u2 = Math.acos((r2 * r2 + d * d - r1 * r1) / (2 * r2 * d)); }
  const q = Math.atan2(b[1] - a[1], b[0] - a[0]), m = Math.acos((r1 - r2) / d), v = 0.56;
  const a1 = q + u1 + (m - u1) * v, a2 = q - u1 - (m - u1) * v, b1 = q + Math.PI - u2 - (Math.PI - u2 - m) * v, b2 = q - Math.PI + u2 + (Math.PI - u2 - m) * v;
  const p1 = at(a, r1, a1), p2 = at(a, r1, a2), p3 = at(b, r2, b1), p4 = at(b, r2, b2);
  const k = Math.min(v * 2.4, Math.hypot(p1[0] - p3[0], p1[1] - p3[1]) / (r1 + r2)) * Math.min(1, (d * 2) / (r1 + r2)), h = Math.PI / 2;
  return `M${p1}C${at(p1, r1 * k, a1 - h)} ${at(p3, r2 * k, b1 + h)} ${p3}L${p4}C${at(p4, r2 * k, b2 - h)} ${at(p2, r1 * k, a2 + h)} ${p2}Z`;
}
const pour = (to, k) => { const c = [TOP[0] + (to[0] - TOP[0]) * k, TOP[1] + (to[1] - TOP[1]) * k, 22 + (to[2] - 22) * k]; return `${neck(TOP, c)}M${c[0] - c[2]} ${c[1]}a${c[2]} ${c[2]} 0 1 0 ${c[2] * 2} 0a${c[2]} ${c[2]} 0 1 0 ${-c[2] * 2} 0Z`; };
const ease = (x) => { const k = Math.min(1, Math.max(0, x)); return k * k * k * (k * (k * 6 - 15) + 10); };
const Disc = ({ c, name, id }) => (
  <>
    <clipPath id={id}><circle cx={c[0]} cy={c[1]} r={c[2] - 8} /></clipPath>
    <image href={`/hero/${name}.webp`} x={c[0] - c[2]} y={c[1] - c[2]} width={c[2] * 2} height={c[2] * 2} clipPath={`url(#${id})`} />
    <circle cx={c[0]} cy={c[1]} r={c[2] - 8} fill="url(#hw-moody)" />
  </>
);
const SIDES = [["Business", "01"], ["Personal", "02"]];
function Joined({ live }) {
  const right = useRef(null), left = useRef(null), want = useRef(1);
  const [side, setSide] = useState(1);
  const pick = (n) => { want.current = n; setSide(n); };
  // it changes over by itself, and starts counting again after a click
  useEffect(() => {
    if (!live) return undefined;
    const id = setTimeout(() => pick(1 - side), 4200);
    return () => clearTimeout(id);
  }, [live, side]);
  useEffect(() => {
    if (!live) return undefined;
    // lets go of one circle, then pours into the other
    let raf = 0, last = 0;
    const p = [want.current, 1 - want.current], path = [right, left], to = [RIGHT, LEFT];
    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
      [0, 1].forEach((i) => {
        const goal = want.current === 1 - i ? 1 : 0;
        if (p[i] === goal || (goal && p[1 - i] > 0.35)) return;
        p[i] = goal ? Math.min(1, p[i] + dt / 0.95) : Math.max(0, p[i] - dt / 0.8);
        path[i].current.setAttribute("d", pour(to[i], ease(p[i])));
      });
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [live]);
  return (
    <>
      <svg viewBox="0 0 430 400">
        <defs>
          <pattern id="hw-grid" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="4.500" cy="4.500" r="0.8" fill="#8f8f8c" fillOpacity="0.62" /></pattern>
          <linearGradient id="hw-plate" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e9e9e7" /><stop offset="1" stopColor="#d3d3d0" /></linearGradient>
          <linearGradient id="hw-edge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" /><stop offset="0.5" stopColor="#fff" stopOpacity="0.5" /><stop offset="1" stopColor="#fff" stopOpacity="0.15" /></linearGradient>
          <radialGradient id="hw-moody" cx="0.36" cy="0.3" r="0.78"><stop offset="0.35" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.4" /></radialGradient>
        </defs>
        <path d={PLATE} fill="url(#hw-plate)" /><path d={PLATE} fill="url(#hw-grid)" /><path d={PLATE} fill="none" stroke="url(#hw-edge)" strokeWidth="2" />
        {[TOP, RIGHT, LEFT].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}
        <path ref={right} d={pour(RIGHT, 1)} /><path ref={left} d={pour(LEFT, 0)} />
        <Disc c={TOP} name="portrait1" id="hw-c1" /><Disc c={RIGHT} name="portrait2" id="hw-c2" />
        <g fill="#fff" transform={`translate(${LEFT[0] - 34} ${LEFT[1] - 27}) scale(0.16)`}>
          {[TOP, RIGHT, LEFT].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}<path d={pour(RIGHT, 1)} />
        </g>
      </svg>
      <div className="hw-switch" data-side={side}>
        {SIDES.map(([name, n], i) => <span key={name} data-on={i === side ? "true" : "false"} onClick={() => pick(i)}>{name}<sup>{n}</sup></span>)}
      </div>
      <p className="hw-under">Two sides, one profile</p>
    </>
  );
}

/* 4. a timer you turn, on black */
const MINUTES = [25, 45, 60, 15], R = 82, LEN = 2 * Math.PI * R * 0.75;
function Timer({ live }) {
  const n = useTurn(MINUTES.length, 2600, live), v = MINUTES[n], k = v / 75;
  return (
    <>
      <header><h3>Deep focus</h3><p>Phone down, kettle on</p></header>
      <div className="hw-knob">
        <svg viewBox="0 0 200 200" fill="none">
          {Array.from({ length: 61 }, (_, i) => <path key={i} d={i % 5 ? "M100 5v4" : "M100 2v7"} stroke="#fff" strokeOpacity={i / 60 <= k ? 0.92 : 0.24} strokeWidth="1.3" strokeLinecap="round" transform={`rotate(${i * 4.5 - 135} 100 100)`} />)}
          <circle cx="100" cy="100" r={R} stroke="#000" strokeWidth="6" strokeLinecap="round" strokeDasharray={`${LEN} 999`} transform="rotate(135 100 100)" /><circle cx="100" cy="100" r={R} stroke="#fff" strokeOpacity="0.1" strokeWidth="4" strokeLinecap="round" strokeDasharray={`${LEN} 999`} transform="rotate(135 100 100)" />
          <circle className="hw-arc" cx="100" cy="100" r={R} stroke="#F2D766" strokeWidth="4" strokeLinecap="round" strokeDasharray={`${LEN * k} 999`} transform="rotate(135 100 100)" />
        </svg>
        <img src="/hero/knob.webp" alt="" draggable="false" />
        <i className="hw-cap" style={{ transform: `rotate(${k * 270 - 135}deg)` }} />
        <b key={v}>{v}<small>min</small></b>
      </div>
      <footer><Pill dot tone="is-line">Session {n + 1} of 4</Pill></footer>
    </>
  );
}

const WIDGETS = [["beats", Beats], ["idol", Idol], ["joined", Joined], ["timer", Timer]];

export default function StoryWidgets({ on, live, warm }) {
  const row = useRef(null);
  const [calm] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  // on narrow screens the row starts with the middle widget in the middle
  useLayoutEffect(() => {
    const el = row.current, c = el.children[2];
    if (el.scrollWidth > el.clientWidth + 2) el.scrollLeft = c.offsetLeft + c.offsetWidth / 2 - el.clientWidth / 2;
  }, []);
  return (
    <div className="hw" data-on={on ? "true" : "false"} data-live={live ? "true" : "false"} data-warm={warm ? "true" : undefined} aria-hidden="true">
      <style>{CSS}</style>
      <div className="hw-row" ref={row}>
        {WIDGETS.map(([id, W], i) => (
          <div className={`hw-slot hw-w-${id}`} key={id} style={{ "--i": i }}>
            <div className={`hw-card hw-${id}`}><W live={(live || warm) && !calm} /></div>
          </div>
        ))}
      </div>
    </div>
  );
}

const CSS = `
.hw { position:absolute; inset:0; container-type:size; --u:min((100cqw - 96px) / 1652, 100cqh / 1240, 0.86px); }
.hw[data-on="false"] { visibility:hidden; transition:visibility 0s 300ms; }
.hw[data-warm] { visibility:visible; transition:none; } .hw[data-warm] .hw-slot { opacity:0.004; transform:none; transition:none; }
.hw[data-live="false"] .hw-card *, .hw[data-live="false"] .hw-card *::before, .hw[data-live="false"] .hw-card *::after { animation-play-state:paused; }
.hw-row { position:absolute; left:0; right:0; top:calc(57.5cqh - var(--u) * 200 - 16px); display:flex; justify-content:center; gap:calc(var(--u) * 22); padding:16px 0; }
.hw-slot { flex:none; height:calc(var(--u) * 400); width:calc(var(--w) * var(--u)); opacity:0; transform:scale(0.965); transition:opacity 240ms ease, transform 300ms ease; }
.hw[data-on="true"] .hw-slot { opacity:1; transform:none; transition:opacity 380ms ease, transform 560ms cubic-bezier(.16,.84,.24,1); transition-delay:calc(var(--i) * 45ms); }
.hw-w-beats { --w:400; } .hw-w-idol { --w:470; } .hw-w-joined { --w:430; } .hw-w-timer { --w:286; }
.hw-card { position:relative; box-sizing:border-box; width:100%; height:100%; border-radius:calc(var(--u) * 64); overflow:hidden; color:#f7f7f4; font-size:calc(var(--u) * 23); font-weight:400; line-height:1.2; letter-spacing:0; word-spacing:0.04em; text-align:center;
  transition:transform 600ms cubic-bezier(.2,.8,.2,1); }
@supports (corner-shape:squircle) { .hw-card { border-radius:calc(var(--u) * 104); corner-shape:squircle; } .hw-beats { corner-shape:round; border-radius:50%; } }
@media (hover:hover) { .hw-card:hover { transform:translateY(calc(var(--u) * -16)); } }
.hw[data-live="true"] .hw-card { pointer-events:auto; }
/* words: a heading, a quieter line under it, and pills */
.hw-card :is(h3, p, b) { margin:0; font-weight:400; } .hw-card :is(i, em) { font-style:normal; } .hw-card img { display:block; }
.hw-card h3 { font-size:calc(var(--u) * 33); letter-spacing:-0.022em; line-height:1.08; color:#fff; white-space:nowrap; }
.hw-card p { font-size:calc(var(--u) * 22); line-height:1.28; letter-spacing:-0.002em; color:rgba(247,247,244,0.64); text-wrap:balance; }
.hw-pill { display:inline-flex; align-items:center; gap:calc(var(--u) * 9); box-sizing:border-box; height:calc(var(--u) * 40); padding:0 calc(var(--u) * 17); border-radius:99px; font-size:calc(var(--u) * 20.5); line-height:1; letter-spacing:0; white-space:nowrap; }
.hw-pill i { width:calc(var(--u) * 9); height:calc(var(--u) * 9); border-radius:50%; background:#F2D766; box-shadow:0 0 calc(var(--u) * 12) rgba(242,215,102,0.8); animation:hw-blink 2.2s ease-in-out infinite; }
@keyframes hw-blink { 50% { opacity:0.35; } }
.hw-pill.is-line { color:rgba(255,255,255,0.9); background:rgba(255,255,255,0.07); box-shadow:inset 0 1px 0 rgba(255,255,255,0.16), inset 0 0 0 1px rgba(255,255,255,0.08); }
.hw-pill.is-light { height:calc(var(--u) * 50); padding:0 calc(var(--u) * 24); color:#121210; background:linear-gradient(180deg, #ffffff, #dcdcd9); box-shadow:inset 0 1px 0 #fff, inset 0 -1px 0 rgba(0,0,0,0.12), 0 calc(var(--u) * 8) calc(var(--u) * 18) rgba(0,0,0,0.4); }

.hw-beats { border-radius:50%; background:radial-gradient(circle at 50% 18%, #141a21 0%, #090d12 48%, #05080b 100%);
  box-shadow:inset 0 1px 1px rgba(255,255,255,0.3), inset 0 0 0 1px rgba(255,255,255,0.07), inset 0 calc(var(--u) * -14) calc(var(--u) * 34) rgba(0,0,0,0.6), 0 calc(var(--u) * 26) calc(var(--u) * 50) calc(var(--u) * -22) rgba(0,0,0,0.75); }
.hw-beats canvas { position:absolute; inset:0; width:100%; height:100%; }
.hw-beats header { position:absolute; left:0; right:0; top:calc(var(--u) * 30); display:grid; justify-items:center; } .hw-beats h3 { margin-top:calc(var(--u) * 12); } .hw-beats p { margin-top:calc(var(--u) * 5); font-size:calc(var(--u) * 21); }

/* dark glass: see-through, a thin rim of light that dies away down the
   sides, and a lens with a little amber caught in its edge */
.hw-idol { text-align:left; background:linear-gradient(180deg, rgba(62,62,66,0.5) 0%, rgba(33,33,36,0.52) 34%, rgba(16,16,18,0.64) 100%); box-shadow:inset 0 calc(var(--u) * 30) calc(var(--u) * 50) calc(var(--u) * -28) rgba(255,255,255,0.2), inset 0 calc(var(--u) * -22) calc(var(--u) * 40) calc(var(--u) * -26) rgba(255,255,255,0.16), 0 calc(var(--u) * 26) calc(var(--u) * 50) calc(var(--u) * -20) rgba(0,0,0,0.6); }
.hw-rim { position:absolute; inset:0; border-radius:inherit; corner-shape:inherit; pointer-events:none; padding:max(1px, calc(var(--u) * 2.5)); background:linear-gradient(180deg, rgba(255,255,255,0.72) 0%, rgba(255,255,255,0.2) 16%, rgba(255,255,255,0.05) 45%, rgba(255,255,255,0.08) 78%, rgba(255,255,255,0.5) 100%);
  -webkit-mask:linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0); mask:linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0); }
.hw-lens { position:absolute; right:calc(var(--u) * 26); top:50%; width:calc(var(--u) * 224); height:calc(var(--u) * 224); translate:0 -50%; border-radius:50%;
  background:radial-gradient(circle at 26% 92%, rgba(255,150,40,0.9) 0%, rgba(255,120,30,0.34) 9%, transparent 21%), radial-gradient(circle at 93% 74%, rgba(255,190,90,0.6) 0%, transparent 12%), linear-gradient(180deg, #4b4b4e 0%, #3d3d40 45%, #57575a 100%);
  box-shadow:inset calc(var(--u) * -3) calc(var(--u) * 3) calc(var(--u) * 3) rgba(255,255,255,0.6), inset calc(var(--u) * 3) calc(var(--u) * -2) calc(var(--u) * 3) rgba(255,255,255,0.28), inset 0 0 calc(var(--u) * 26) rgba(0,0,0,0.3), 0 0 0 1px rgba(0,0,0,0.5), 0 calc(var(--u) * 20) calc(var(--u) * 34) rgba(0,0,0,0.5); }
.hw-figure { position:absolute; right:calc(var(--u) * 36); top:50%; width:calc(var(--u) * 204); height:calc(var(--u) * 272); translate:0 -52%; }
.hw-figure :is(img, canvas) { position:absolute; inset:0; width:100%; height:100%; } .hw-figure[data-ready] img { display:none; }
.hw-shade { position:absolute; right:calc(var(--u) * 84); top:calc(50% + calc(var(--u) * 112)); width:calc(var(--u) * 108); height:calc(var(--u) * 18); border-radius:50%; background:radial-gradient(closest-side, rgba(0,0,0,0.75), transparent); }
.hw-words { position:absolute; left:calc(var(--u) * 34); top:calc(var(--u) * 34); bottom:calc(var(--u) * 34); width:calc(var(--u) * 200); display:flex; flex-direction:column; align-items:flex-start; } .hw-words h3 { margin-top:auto; font-size:calc(var(--u) * 40); } .hw-words p { margin:calc(var(--u) * 12) 0 calc(var(--u) * 24); }

.hw-joined, .hw-joined:hover { border-radius:0; corner-shape:round; overflow:visible; }
.hw-joined > svg { position:absolute; inset:0; width:100%; height:100%; overflow:visible; filter:drop-shadow(0 calc(var(--u) * 18) calc(var(--u) * 20) rgba(0,0,0,0.4)); }
.hw-switch { position:absolute; left:50%; top:calc(var(--u) * 284); translate:-50% 0; display:grid; grid-template-columns:1fr 1fr; box-sizing:border-box; width:calc(var(--u) * 262); height:calc(var(--u) * 54); padding:calc(var(--u) * 5); border-radius:99px; background:#000; box-shadow:0 calc(var(--u) * 8) calc(var(--u) * 16) calc(var(--u) * -6) rgba(0,0,0,0.5); }
.hw-switch::before { content:""; position:absolute; left:calc(var(--u) * 5); top:calc(var(--u) * 5); bottom:calc(var(--u) * 5); width:calc(var(--u) * 126); border-radius:99px; background:#fff; transition:transform 700ms cubic-bezier(.5,0,.1,1); } .hw-switch[data-side="1"]::before { transform:translateX(100%); }
.hw-switch span { position:relative; display:flex; align-items:center; justify-content:center; font-size:calc(var(--u) * 22); color:#fff; transition:color 400ms 150ms; } .hw-switch span[data-on="true"] { color:#000; } .hw-switch sup { align-self:flex-start; margin:calc(var(--u) * 10) 0 0 calc(var(--u) * 3); font-size:calc(var(--u) * 11); line-height:1; }
.hw-card p.hw-under { position:absolute; left:0; right:0; top:calc(var(--u) * 351); font-size:calc(var(--u) * 19.5); line-height:1; color:#5d5d5a; }

.hw-timer { background:linear-gradient(180deg, #1d1d20 0%, #0d0d0f 45%, #060607 100%); box-shadow:inset 0 1px 0 rgba(255,255,255,0.26), inset 0 0 0 1px rgba(255,255,255,0.07), 0 calc(var(--u) * 26) calc(var(--u) * 50) calc(var(--u) * -20) rgba(0,0,0,0.75); }
.hw-timer header { position:absolute; left:0; right:0; top:calc(var(--u) * 32); } .hw-timer p { margin-top:calc(var(--u) * 7); } .hw-timer footer { position:absolute; left:0; right:0; bottom:calc(var(--u) * 28); }
.hw-knob { position:absolute; left:50%; top:calc(var(--u) * 219); width:calc(var(--u) * 212); height:calc(var(--u) * 212); translate:-50% -50%; }
.hw-knob :is(svg, img) { position:absolute; inset:0; width:100%; height:100%; } .hw-knob path { transition:stroke-opacity 500ms; } .hw-arc { transition:stroke-dasharray 800ms cubic-bezier(.3,1.2,.4,1); filter:drop-shadow(0 0 3px rgba(242,215,102,0.5)); }
.hw-knob img { inset:16%; width:68%; height:68%; filter:drop-shadow(0 calc(var(--u) * 12) calc(var(--u) * 12) rgba(0,0,0,0.8)); }
.hw-cap { position:absolute; inset:23%; transition:transform 800ms cubic-bezier(.3,1.2,.4,1); }
.hw-cap::after { content:""; position:absolute; left:50%; top:5%; width:calc(var(--u) * 4); height:calc(var(--u) * 15); translate:-50% 0; border-radius:9px; background:#161614; box-shadow:0 1px 0 rgba(255,255,255,0.7); }
.hw-knob b { position:absolute; inset:0; display:grid; place-content:center; justify-items:center; color:#121210; font-weight:300; font-size:calc(var(--u) * 44); line-height:0.95; letter-spacing:-0.045em; animation:hw-say 500ms cubic-bezier(.16,.84,.24,1); } .hw-knob small { font-size:calc(var(--u) * 16); font-weight:400; letter-spacing:0; }
@keyframes hw-say { from { opacity:0; transform:translateY(calc(var(--u) * 8)); } }

@media (max-width:1080px) {
  .hw { --u:min((100cqw - 72px) / 892, 100cqh / 1330, 0.92px); }
  .hw-row { flex-wrap:wrap; top:calc(56cqh - var(--u) * 411 - 16px); padding:16px calc((100% - var(--u) * 896) / 2); }
}
@media (max-width:700px) {
  .hw { --u:min(100cqh / 1180, 0.7px); }
  .hw-row { flex-wrap:nowrap; justify-content:flex-start; top:calc(55cqh - var(--u) * 200 - 16px); padding:16px calc((100% - var(--u) * 430) / 2); overflow-x:auto; overscroll-behavior-x:contain; scroll-snap-type:x mandatory; scrollbar-width:none; }
  .hw[data-live="true"] .hw-row { pointer-events:auto; }
  .hw-row::-webkit-scrollbar { display:none; }
  .hw-slot { scroll-snap-align:center; }
}
@media (prefers-reduced-motion: reduce) { .hw *, .hw *::before, .hw *::after { animation:none !important; transition:none !important; } }
`;
