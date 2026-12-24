/* Plays the About page's story. One value, `s`, runs from 0 to 3 and decides
   everything, so it plays forwards and backwards:
     0     nothing here: the first screen is words, in the page itself
     1, 2  an isometric line drawing
     3     the lit cube opens into four sheets, and each unfolds into the
           outline of a widget; then the widgets themselves come up
           (`input.onUp`, StoryWidgets.jsx)
   The drawing is all in processDrawing.js. */
import { createDrawing } from "./processDrawing.js";

const TIMES = [0.6, 2.5, 2.1, 2.4]; // seconds each part takes to play
const UP = 2.78;                  // from here the widgets are on

export function createScene(host, input) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const drawing = createDrawing(host);
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  const layout = () => {
    const W = host.clientWidth || 1, H = host.clientHeight || 1, top = input.top || 82, wide = W / H > 1.05;
    const from = top + (wide ? Math.max(92, H * 0.158) : Math.min(170, Math.max(124, H * 0.16))), room = H - from - (wide ? 34 : 60);
    drawing.resize(W, H, dpr, from + room * 0.075, room * 0.85, wide);
  };
  const ro = new ResizeObserver(layout); ro.observe(host);

  let s = input.part, t = 0, last = 0, raf = 0, slow = 0, count = 0, up = null;
  const m = { x: 0, y: 0, tx: 0, ty: 0 };
  const move = (e) => { if (e.pointerType !== "mouse") return; const r = host.getBoundingClientRect(); m.tx = (e.clientX - r.left) / r.width - 0.5; m.ty = 0.5 - (e.clientY - r.top) / r.height; };
  window.addEventListener("pointermove", move, { passive: true });
  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    const gap = now - last, dt = Math.min(0.06, gap / 1000 || 0.016); last = now;
    if (document.hidden || input.hidden) return;
    // a slow screen gets a slightly coarser drawing
    if (gap < 200) { count++; if (gap > 26) slow++; if (count >= 80) { if (slow > 44 && dpr > 1) { dpr = Math.max(1, dpr * 0.8); layout(); } count = slow = 0; } }
    if (!still) t += dt;
    m.x += (m.tx - m.x) * 0.07; m.y += (m.ty - m.y) * 0.07;
    // forwards at its own pace (hurrying if it has fallen behind); back quickly
    const to = input.part;
    if (still) s = to;
    else if (s < to) { const p = Math.min(3, Math.floor(s + 1e-6) + 1); s = Math.min(to, s + (dt / TIMES[p]) * (to - s > 1.001 ? 5 : 1)); }
    else if (s > to) s = Math.max(to, s - dt * Math.max(1.6, (s - to) * 1.6));
    drawing.draw(s, t, m.x, m.y);
    if (up !== s >= UP) { up = s >= UP; input.onUp(up); }
  };
  layout();
  raf = requestAnimationFrame((n) => { last = n; host.dataset.ready = "true"; frame(n); });
  return () => { cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener("pointermove", move); drawing.stop(); };
}
