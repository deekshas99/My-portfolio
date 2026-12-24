import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import StoryWidgets from "./StoryWidgets.jsx";

/* The About page's story: how I work, in three scrolls. The words are here;
   the picture (a line drawing that becomes four finished widgets) is in
   processScene.js, fetched once the page is up. */

export const STEPS = [
  { name: "Understand", line: "First, I find where people get lost." },
  { name: "Shape", line: "Then I draw one clear way through." },
  { name: "Build", line: "And I build it, layer by layer." },
];
const LAST = STEPS.length;
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* types a line out; the rest is there but clear, so nothing moves as it grows */
function Typed({ text, play }) {
  const [n, setN] = useState(play ? 0 : text.length);
  useEffect(() => {
    if (!play) return undefined;
    let i = 0, iv;
    const to = setTimeout(() => { iv = setInterval(() => { i += 1; setN(i); if (i >= text.length) clearInterval(iv); }, 20); }, 120);
    return () => { clearTimeout(to); clearInterval(iv); };
  }, [play, text]);
  return <>{text.slice(0, n)}<i className="ps-caret" data-done={n >= text.length} /><span className="ps-unwritten">{text.slice(n)}</span></>;
}

export default function ProcessStage({ part: raw }) {
  const part = Math.min(LAST, raw);
  const box = useRef(null), prev = useRef(part);
  const input = useRef({ part, hidden: false, top: 82 });
  // the widgets wait for the drawing to reach them; without it they just come
  const [up, setUp] = useState(false), [undrawn, setUndrawn] = useState(false);
  const forward = part > prev.current;
  useEffect(() => { prev.current = part; }, [part]);
  useLayoutEffect(() => {
    input.current.part = part;
    // once the achievements are fully up there is nothing here to draw
    if (raw <= LAST) { input.current.hidden = false; return undefined; }
    const id = setTimeout(() => { input.current.hidden = true; }, 900);
    return () => clearTimeout(id);
  }, [part, raw]);
  useEffect(() => {
    const live = input.current = { ...input.current, gone: false, onUp: setUp };
    let stop = () => {};
    live.top = parseFloat(getComputedStyle(box.current).getPropertyValue("--top")) || 82;
    import("./processScene.js").then((m) => (live.gone ? null : m.createScene(box.current, live))).then((f) => { if (f) { stop = f; if (live.gone) f(); } })
      .catch((err) => { console.warn("The story's picture could not be drawn:", err); setUndrawn(true); });
    return () => { live.gone = true; stop(); };
  }, []);
  // the first painting of the widgets is slow, so it is done once, unseen,
  // while the first screen is being read
  const [warm, setWarm] = useState(false);
  useEffect(() => {
    const a = setTimeout(() => setWarm(true), 2600), b = setTimeout(() => setWarm(false), 3800);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []);
  const shown = part === LAST && (up || undrawn);
  return (
    <div className="ps">
      <style>{CSS}</style>
      <ol className="ps-read">{STEPS.map((s) => <li key={s.name}>{s.line}</li>)}</ol>
      <div className="ps-scene" ref={box} aria-hidden="true" />
      <StoryWidgets on={shown} live={shown && raw === LAST} warm={warm && !shown} />
      {part > 0 && <p className="ps-line" key={part} aria-hidden="true"><Typed text={STEPS[part - 1].line} play={forward && !still()} /></p>}
    </div>
  );
}

const SANS = "'Neue Haas Grotesk Display Pro', 'Inter Tight', 'Helvetica Neue', Arial, sans-serif"; // the site's own
const CSS = `
.ps { position:absolute; inset:0; z-index:0; pointer-events:none; color:#f7f7f4; font-family:${SANS}; font-weight:300;
  opacity:clamp(0, calc(1 - var(--p) * 2.2), 1); transform:scale(calc(1 - var(--p) * 0.25)); transform-origin:50% 60%; }
.ps-read { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); margin:0; padding:0; list-style:none; }
.ps-scene { position:absolute; inset:0; opacity:0; transition:opacity 700ms ease; }
.ps-scene[data-ready="true"] { opacity:1; }
.ps-scene canvas { position:absolute; inset:0; display:block; width:100%; height:100%; }
.ps-line { position:absolute; margin:0; left:50%; top:calc(var(--top) + clamp(12px, 3.6vh, 40px)); translate:-50% 0; width:min(100% - 2 * var(--pad-x), 900px); text-align:center;
  font-size:clamp(25px, calc(1.5vw + 16px), 50px); line-height:1.14; letter-spacing:-0.022em; word-spacing:0.04em; text-wrap:balance; }
.ps-unwritten { color:transparent; }
.ps-caret { font-style:normal; position:relative; display:inline-block; width:0; height:0.8em; }
.ps-caret::after { content:""; position:absolute; left:0.08em; bottom:-0.1em; width:1.5px; height:0.98em; background:#F2D766; }
.ps-caret[data-done="true"]::after { animation:ps-blink 900ms steps(1) 3 forwards; }
@keyframes ps-blink { 50%, 100% { opacity:0; } }
`;
