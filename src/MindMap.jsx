import { useEffect, useLayoutEffect, useRef, useState, useCallback, useId } from "react";
import { Plus, Minus, Maximize2, X } from "lucide-react";
import SilverArrow from "./SilverArrow.jsx";
import { mindMapOwner, threads, visitorRoles, mapMembers } from "./mindMapData";
import { subscribe, validEmail } from "./lib/subscribe";
import { listComments, addComment, commentsAreLocal, COMMENT_MAX } from "./lib/comments";
import "./MindMap.css";

/* ----------------------------------------------------------------
   Ideation mind map: one sky, everything floating in it.
   You sit in the centre, threads around you, each thread's
   observations / data / next steps around the thread. Every circle
   is sized by how much it has to say, and a single click opens it
   in the card on the right.
   Content lives in src/mindMapData.js.
---------------------------------------------------------------- */

const STAGES = [
  { key: "observations", kind: "obs", one: "Observation", plural: "Observations", shape: "triangle" },
  { key: "data", kind: "data", one: "Data", plural: "Data", shape: "square" },
  { key: "next", kind: "next", one: "Next step", plural: "Next steps", shape: "circle" },
];

const pad2 = (n) => String(n).padStart(2, "0");

export function latestUpdate() {
  return threads.reduce((m, th) => (th.updated && th.updated > m ? th.updated : m), "");
}

function formatDate(iso) {
  if (!iso) return "";
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

/* split text into lines of at most `max` characters */
function wrap(text, max) {
  const lines = [];
  let line = "";
  for (const word of String(text).split(/\s+/)) {
    if (line && (line + " " + word).length > max) {
      lines.push(line);
      line = word;
    } else line = line ? line + " " + word : word;
  }
  if (line) lines.push(line);
  return lines;
}

/* ----------------------------------------------------------------
   layout: you in a sphere at the centre, threads around you, each
   thread's observations / data / next steps fanned out on thin lines
---------------------------------------------------------------- */

const CENTER_R = 58;
/* the glass tile that stands for a thread on the map */
/* a slim glass rim: 4 units round the picture, the title tucked close under it */
/* a thread tile: a white card holding its picture, with a serif caption and
   a small uppercase label set underneath, outside the card */
const TILE = { w: 84, pad: 0, r: 8, line: 15, gap: 9, sub: 13 };
TILE.pic = TILE.w - TILE.pad * 2;
const tileHeight = (lines) => TILE.w + TILE.gap + lines * TILE.line + TILE.sub;

function labelPlacement(node) {
  const c = Math.cos(node.angle ?? Math.PI / 2);
  const s = Math.sin(node.angle ?? Math.PI / 2);
  if (c > 0.35) return { x: 14, y: 4, anchor: "start" };
  if (c < -0.35) return { x: -14, y: 4, anchor: "end" };
  return s < 0 ? { x: 0, y: -16, anchor: "middle" } : { x: 0, y: 24, anchor: "middle" };
}

/* rough label footprint in map units, padded for the zoomed-out text size */
const LABEL_PAD = 1.45;
function labelBox(node) {
  if (node.type === "center") return { l: -CENTER_R - 14, r: CENTER_R + 14, t: -CENTER_R - 14, b: CENTER_R + 14 };
  if (node.type === "thread") {
    const hw = (TILE.w / 2) * LABEL_PAD * 0.8 + 10;
    const hh = (tileHeight(2) / 2) * LABEL_PAD * 0.8 + 10;
    return { l: node.x - hw, r: node.x + hw, t: node.y - hh, b: node.y + hh };
  }
  const place = node.type === "thread" ? { x: 0, y: 30, anchor: "middle" } : labelPlacement(node);
  const lines = wrap(node.label, node.type === "thread" ? 24 : 18);
  const w = Math.max(...lines.map((l) => l.length)) * 6.8 * LABEL_PAD;
  const h = lines.length * 14 * LABEL_PAD;
  const ox = place.x * LABEL_PAD;
  const top = node.y + place.y * LABEL_PAD - 11 * LABEL_PAD - (place.y < 0 ? (lines.length - 1) * 14 * LABEL_PAD : 0);
  const left = place.anchor === "start" ? node.x + ox : place.anchor === "end" ? node.x + ox - w : node.x - w / 2;
  return { l: left - 8, r: left + w + 8, t: top - 6, b: top + h + 6 };
}
const overlaps = (a, b) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;

function buildLayout() {
  const nodes = [{ id: "me", type: "center", x: 0, y: 0, r: CENTER_R, label: mindMapOwner.name }];
  const links = [];
  const n = threads.length || 1;
  const R = 340;
  const boxes = [labelBox(nodes[0])];

  threads.forEach((th, i) => {
    const a = ((th.angle ?? -90 + 30 + (i * 360) / n) * Math.PI) / 180;
    const tx = Math.cos(a) * R;
    const ty = Math.sin(a) * R;
    const tid = `t:${th.id}`;
    nodes.push({ id: tid, type: "thread", x: tx, y: ty, r: 80, label: th.title, num: i + 1, thread: th.id, angle: a, image: th.image });
    links.push({ from: "me", to: tid });

    const kids = STAGES.flatMap((st) => (th[st.key] || []).map((item) => ({ st, item })));
    const spread = Math.min((200 * Math.PI) / 180, ((28 * Math.PI) / 180) * Math.max(1, kids.length - 1));
    boxes.push(labelBox({ x: tx, y: ty, type: "thread", label: th.title }));
    kids.forEach(({ st, item }, j) => {
      const ca = kids.length === 1 ? a : a - spread / 2 + (j * spread) / (kids.length - 1);
      const id = `${tid}:${item.id}`;
      const node = { id, type: st.kind, shape: st.shape, label: item.label, thread: th.id, item: item.id, angle: ca, r: 40, open: st.kind === "next" && !item.done };
      /* walk outward along the branch until the label has room */
      const base = 160 + (j % 2) * 80;
      for (let step = 0; step < 6; step++) {
        const dist = base + step * 36;
        node.x = tx + Math.cos(ca) * dist;
        node.y = ty + Math.sin(ca) * dist;
        if (!boxes.some((b) => overlaps(b, labelBox(node)))) break;
        if (step === 5) {
          node.x = tx + Math.cos(ca) * base;
          node.y = ty + Math.sin(ca) * base;
        }
      }
      boxes.push(labelBox(node));
      nodes.push(node);
      links.push({ from: tid, to: id, dashed: st.kind === "next" && !item.done });
    });
  });

  const x0 = Math.min(...boxes.map((b) => b.l));
  const y0 = Math.min(...boxes.map((b) => b.t));
  const x1 = Math.max(...boxes.map((b) => b.r));
  const y1 = Math.max(...boxes.map((b) => b.b));
  return {
    nodes,
    links,
    byId: Object.fromEntries(nodes.map((nd) => [nd.id, nd])),
    box: { x: x0 - 20, y: y0 - 20, w: x1 - x0 + 40, h: y1 - y0 + 40 },
  };
}

const LAYOUT = buildLayout();

/* narrow tablets and phones: full-width map, the pill opens over it */
const COMPACT = "(max-width: 900px)";
function useMedia(query) {
  const [match, setMatch] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setMatch(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return match;
}

/* faint specks of light in the sky; fixed positions so they don't jump */
const MOTES = Array.from({ length: 160 }, (_, i) => {
  const r = (n) => {
    const v = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
    return v - Math.floor(v);
  };
  return { x: r(1) * 100, y: r(2) * 100, s: 0.6 + r(3) * 1, o: 0.25 + r(4) * 0.45, d: 14 + r(5) * 18, t: 3 + r(6) * 5, delay: -r(7) * 20 };
});
const ORIGIN = { x: 0, y: 0 };

/* ----------------------------------------------------------------
   pan + zoom on an svg <g>
---------------------------------------------------------------- */

function usePanZoom(svgRef, active, minK, focusPoint, onBackground) {
  const [view, setView] = useState({ x: 0, y: 0, k: 1 });
  const [glide, setGlide] = useState(false);
  const drag = useRef(null);

  const fit = useCallback(
    (box, margin = 40, animate = false) => {
      const el = svgRef.current;
      if (!el) return;
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      const fitK = Math.min(1.2, (w - margin * 2) / box.w, (h - margin * 2) / box.h);
      /* never shrink past legibility: small screens show the middle and pan */
      const k = Math.max(fitK, minK);
      const cx = fitK < minK && focusPoint ? focusPoint.x : box.x + box.w / 2;
      const cy = fitK < minK && focusPoint ? focusPoint.y : box.y + box.h / 2;
      setGlide(animate);
      setView({ k, x: w / 2 - cx * k, y: h / 2 - cy * k });
    },
    [svgRef, minK, focusPoint]
  );

  /* glide so a circle sits inside the given screen rect */
  const reveal = useCallback((node, rect) => {
    setView((v) => {
      const sx = v.x + node.x * v.k;
      const sy = v.y + node.y * v.k;
      const rr = node.r * v.k;
      const fits = sx - rr >= rect.l && sx + rr <= rect.r && sy - rr >= rect.t && sy + rr <= rect.b;
      if (fits) return v;
      setGlide(true);
      /* nudge only as far as needed to bring it clear, not all the way to the middle */
      const nudge = (lo, hi, at) => (at - rr < lo ? lo - (at - rr) : at + rr > hi ? hi - (at + rr) : 0);
      return { ...v, x: v.x + nudge(rect.l, rect.r, sx), y: v.y + nudge(rect.t, rect.b, sy) };
    });
  }, []);

  const zoomAt = useCallback((factor, cx, cy) => {
    setGlide(false);
    setView((v) => {
      const k = Math.min(2.5, Math.max(0.3, v.k * factor));
      const f = k / v.k;
      return { k, x: cx - (cx - v.x) * f, y: cy - (cy - v.y) * f };
    });
  }, []);

  useEffect(() => {
    const el = svgRef.current;
    if (!el || !active) return;
    const onWheel = (e) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      zoomAt(Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [svgRef, active, zoomAt]);

  const handlers = {
    onPointerDown: (e) => {
      if (e.target.closest("[data-node]")) return;
      setGlide(false);
      drag.current = { sx: e.clientX, sy: e.clientY, x: view.x, y: view.y, moved: false };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: (e) => {
      const d = drag.current;
      if (!d) return;
      if (Math.abs(e.clientX - d.sx) + Math.abs(e.clientY - d.sy) > 4) d.moved = true;
      setView((v) => ({ ...v, x: d.x + e.clientX - d.sx, y: d.y + e.clientY - d.sy }));
    },
    onPointerUp: () => {
      const d = drag.current;
      drag.current = null;
      if (d && !d.moved) onBackground?.();
    },
  };

  const zoomBy = (factor) => {
    const el = svgRef.current;
    if (el) zoomAt(factor, el.clientWidth / 2, el.clientHeight / 2);
  };

  return { view, glide, fit, reveal, zoomBy, handlers };
}

/* ----------------------------------------------------------------
   shapes (type marks)
---------------------------------------------------------------- */

/* the outline of each symbol, centred on its middle so a line aimed at the
   node meets the shape squarely */
function shapePoints(shape, size) {
  if (shape === "triangle") {
    const c = (size * 0.25) / 3; /* centroid offset: the point is taller than the base is low */
    return [
      [0, -size * 1.15 - c],
      [size, size * 0.7 - c],
      [-size, size * 0.7 - c],
    ];
  }
  if (shape === "square") {
    const h = size * 0.8;
    return [
      [-h, -h],
      [h, -h],
      [h, h],
      [-h, h],
    ];
  }
  return null;
}

/* how far from the middle the outline is, heading along (ux, uy) */
function shapeReach(shape, size, ux, uy) {
  const pts = shapePoints(shape, size);
  if (!pts) return size * 0.8;
  let best = Infinity;
  for (let i = 0; i < pts.length; i++) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[(i + 1) % pts.length];
    const ex = bx - ax;
    const ey = by - ay;
    const den = ux * ey - uy * ex;
    if (Math.abs(den) < 1e-9) continue;
    const t = (ax * ey - ay * ex) / den;
    const s = (ax * uy - ay * ux) / den;
    if (t > 0 && s >= 0 && s <= 1) best = Math.min(best, t);
  }
  return best === Infinity ? size * 0.8 : best;
}

const SHAPE_SIZE = 7;

function Shape({ shape, open, size = SHAPE_SIZE, className = "mm-shape" }) {
  const cls = `${className}${open ? " is-open" : ""}`;
  const pts = shapePoints(shape, size);
  if (shape === "triangle") return <polygon className={cls} points={pts.map((p) => p.join(",")).join(" ")} />;
  if (shape === "square") return <rect className={cls} x={pts[0][0]} y={pts[0][1]} width={size * 1.6} height={size * 1.6} />;
  return <circle className={cls} r={size * 0.8} />;
}

/* ----------------------------------------------------------------
   the map
---------------------------------------------------------------- */

function MapNode({ n, grow, centerGrow = 1, selected, dim, onPick, onHover }) {
  const go = () => onPick(n.id);
  const a11y = {
    "data-node": true,
    tabIndex: 0,
    role: "button",
    "aria-pressed": selected,
    onClick: go,
    onKeyDown: (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), go()),
    onPointerEnter: () => onHover(n),
    onPointerLeave: () => onHover(null),
    onFocus: () => onHover(n),
    onBlur: () => onHover(null),
  };

  /* the one sphere: you, at the centre */
  if (n.type === "center") {
    const lines = wrap(n.label, 10);
    return (
      <g {...a11y} transform={`translate(${n.x},${n.y}) scale(${centerGrow})`} className={`mm-node mm-center${selected ? " is-selected" : ""}`} aria-label={`About ${n.label}`}>
        <g>
          <circle r={n.r} className="mm-sphere" />
          {lines.map((l, i) => (
            <text key={i} y={6 + (i - (lines.length - 1) / 2) * 18} textAnchor="middle" className="mm-sphere-text">
              {l}
            </text>
          ))}
        </g>
      </g>
    );
  }

  if (n.type === "thread") {
    const { w, r, pic, pad, line: lineH } = TILE;
    const clip = `mm-tile-clip-${n.thread}`;
    const titleLines = wrap(n.label, 18).slice(0, 2);
    const h = tileHeight(titleLines.length);
    const cardTop = -h / 2;
    const picTop = cardTop + pad;
    const textTop = cardTop + w + TILE.gap + 11;
    const th = threads.find((t) => t.id === n.thread);
    const sub = th?.status ? `${th.status}` : "";
    return (
      <g
        {...a11y}
        transform={`translate(${n.x},${n.y}) scale(${grow})`}
        className={`mm-node mm-thread mm-tile${dim ? " is-dim" : ""}${selected ? " is-selected" : ""}`}
        aria-label={`Thread ${n.label}`}
      >
        <defs>
          <clipPath id={clip}>
            <rect x={-pic / 2} y={picTop} width={pic} height={pic} rx={r - pad} />
          </clipPath>
        </defs>
        {/* tiles hold still so the lines stay fixed to their edges */}
        <g>
          <rect x={-w / 2 - 4} y={cardTop - 4} width={w + 8} height={w + 8} rx={r + 4} className="mm-tile-halo" />
          <rect x={-w / 2} y={cardTop} width={w} height={w} rx={r} className="mm-tile-card" />
          {n.image ? (
            <image
              href={n.image}
              x={-pic / 2}
              y={picTop}
              width={pic}
              height={pic}
              preserveAspectRatio="xMidYMid slice"
              clipPath={`url(#${clip})`}
            />
          ) : (
            <rect x={-pic / 2} y={picTop} width={pic} height={pic} rx={r - pad} className="mm-tile-ph" />
          )}
          {titleLines.map((line, i) => (
            <text key={i} y={textTop + i * lineH} textAnchor="middle" className="mm-tile-title">
              {line}
            </text>
          ))}
          {sub && (
            <text y={textTop + titleLines.length * lineH + 1} textAnchor="middle" className="mm-tile-sub">
              {sub}
            </text>
          )}
          {/* an invisible box over the whole tile, so it is one target */}
          <rect x={-w / 2} y={cardTop} width={w} height={h} className="mm-tile-hit" />
        </g>
      </g>
    );
  }

  const place = labelPlacement(n);
  const lines = wrap(n.label, 18);
  const lift = place.y < 0 ? (lines.length - 1) * 14 : 0;
  return (
    <g
      {...a11y}
      transform={`translate(${n.x},${n.y}) scale(${grow})`}
      className={`mm-node mm-${n.type}${dim ? " is-dim" : ""}${n.open ? " is-open" : ""}${selected ? " is-selected" : ""}`}
      aria-label={n.type === "thread" ? `Thread ${n.label}` : n.label}
    >
      <circle r={22} className="mm-hit" />
      <Shape shape={n.shape} open={n.open} />
      {lines.map((line, i) => (
        <text key={i} x={place.x} y={place.y + i * 14 - lift} textAnchor={place.anchor} className="mm-label">
          {line}
        </text>
      ))}
    </g>
  );
}

function SkyMap({ active, selectedId, onPick, onClear, cardMode }) {
  const svg = useRef(null);
  const layout = LAYOUT;
  const compact = useMedia(COMPACT);
  const { view, glide, fit, reveal, zoomBy, handlers } = usePanZoom(svg, active, compact ? 0.27 : 0.45, compact ? null : ORIGIN, onClear);
  const [hover, setHover] = useState(null);

  const refit = useCallback(() => fit(layout.box), [fit, layout.box]);
  useLayoutEffect(() => {
    if (!active) return;
    refit();
    window.addEventListener("resize", refit);
    const glideFit = () => fit(layout.box, 40, true);
    window.addEventListener("mm-relayout", glideFit);
    return () => {
      window.removeEventListener("resize", refit);
      window.removeEventListener("mm-relayout", glideFit);
    };
  }, [active, refit, fit, layout.box]);

  /* keep the clicked circle in view, clear of the card */
  useLayoutEffect(() => {
    const el = svg.current;
    const node = selectedId && layout.byId[selectedId];
    if (!el || !node) return;
    const w = el.clientWidth;
    const h = el.clientHeight;
    const m = 24;
    const rect =
      cardMode === "side"
        ? { l: m, r: w - 380, t: m, b: h - 70 }
        : { l: m, r: w - m, t: m, b: h * 0.48 };
    if (rect.r - rect.l > 120 && rect.b - rect.t > 120) reveal(node, rect);
  }, [selectedId, cardMode, layout.byId, reveal]);

  /* symbols and labels keep a readable size when the map is zoomed out to fit */
  const grow = 1 / Math.max(view.k, compact ? 0.6 : 0.72);

  /* the branch you point at (or opened) stays lit, the rest fades back */
  const focus = hover ? hover.id : selectedId;
  const branch = focus && focus !== "me" ? focus.split(":").slice(0, 2).join(":") : null;
  const lit = (id) => !branch || id === "me" || id === branch || id.startsWith(branch + ":");

  return (
    <div className="mm-stage">
      <svg ref={svg} className="mm-svg" {...handlers} role="group" aria-label="Mind map: click anything to read it">
        <defs>
          <radialGradient id="mm-sun" cx="38%" cy="30%" r="80%">
            <stop offset="0%" stopColor="#5a5a5a" />
            <stop offset="45%" stopColor="#1f1f1f" />
            <stop offset="100%" stopColor="#050505" />
          </radialGradient>
          <linearGradient id="mm-tile-fill" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#d6d5d1" stopOpacity="0.92" />
            <stop offset="40%" stopColor="#c3c2bc" stopOpacity="0.9" />
            <stop offset="75%" stopColor="#aeae9d" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#bdb999" stopOpacity="0.94" />
          </linearGradient>
          <linearGradient id="mm-tile-shine" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fff" stopOpacity="0.28" />
            <stop offset="38%" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <filter id="mm-lift" x="-40%" y="-40%" width="180%" height="190%">
            <feDropShadow dx="0" dy="14" stdDeviation="14" floodColor="#5a4a3a" floodOpacity="0.16" />
          </filter>
        </defs>
        <g className={`mm-world${glide ? " is-gliding" : ""}`} style={{ transform: `translate(${view.x}px,${view.y}px) scale(${view.k})` }}>
          {layout.links.map((l) => {
            const a = layout.byId[l.from];
            const b = layout.byId[l.to];
            /* a line stops on the edge of a thread tile, and on the outline of a symbol */
            const edge = (n, toward) => {
              if (n.shape) {
                const dx = toward.x - n.x;
                const dy = toward.y - n.y;
                const len = Math.hypot(dx, dy) || 1;
                const d = shapeReach(n.shape, SHAPE_SIZE, dx / len, dy / len) * grow;
                return { x: n.x + (dx / len) * d, y: n.y + (dy / len) * d };
              }
              if (n.type !== "thread") return n;
              const hw = (TILE.w / 2) * grow;
              const hh = (tileHeight(wrap(n.label, 18).slice(0, 2).length) / 2) * grow;
              const dx = toward.x - n.x;
              const dy = toward.y - n.y;
              const t = Math.min(dx ? hw / Math.abs(dx) : Infinity, dy ? hh / Math.abs(dy) : Infinity);
              return { x: n.x + dx * t, y: n.y + dy * t };
            };
            const p1 = edge(a, b);
            const p2 = edge(b, a);
            return (
              <line
                key={l.to}
                className={`mm-link${l.dashed ? " is-dashed" : ""}${lit(l.to) ? "" : " is-dim"}`}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
              />
            );
          })}
          {layout.nodes.map((n) => (
            <MapNode key={n.id} n={n} grow={grow} centerGrow={compact ? grow : 1} selected={n.id === selectedId} dim={!lit(n.id)} onPick={onPick} onHover={setHover} />
          ))}
        </g>
      </svg>

      <div className="mm-foot">
        {/* what the symbols on the map mean */}
        <ul className="mm-legend" aria-label="Key">
          {STAGES.map((st) => (
            <li key={st.key}>
              <svg width="13" height="13" viewBox="-8 -8 16 16" aria-hidden="true">
                <Shape shape={st.shape} size={5.5} />
              </svg>
              {st.plural}
            </li>
          ))}
          <li>
            <svg width="18" height="13" viewBox="0 0 18 13" aria-hidden="true">
              <line x1="1" y1="6.5" x2="17" y2="6.5" className="mm-legend-dash" />
            </svg>
            In progress
          </li>
        </ul>

        <span className="mm-foot-rule" aria-hidden="true" />

        {/* who's following along */}
        <div className="mm-members" title={`${mapMembers.count} members`}>
          <span className="mm-faces" aria-hidden="true">
            {mapMembers.people.slice(0, 3).map((p) => (
              <span key={p.name} className="mm-face" style={{ "--tone": p.tone || "#8c7365" }}>
                {p.photo ? <img src={p.photo} alt="" /> : p.name.charAt(0)}
              </span>
            ))}
          </span>
          <span className="mm-members-count">
            <b>+{Math.max(0, mapMembers.count - Math.min(3, mapMembers.people.length))}</b> members
          </span>
        </div>

        <span className="mm-foot-rule" aria-hidden="true" />

      <div className="mm-zoom">
        <button onClick={() => zoomBy(1 / 1.2)} aria-label="Zoom out">
          <Minus size={13} strokeWidth={1.8} />
        </button>
        <button onClick={refit} aria-label="Fit to screen">
          <Maximize2 size={12} strokeWidth={1.8} />
        </button>
        <button onClick={() => zoomBy(1.2)} aria-label="Zoom in">
          <Plus size={13} strokeWidth={1.8} />
        </button>
      </div>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------
   the card on the right
---------------------------------------------------------------- */

function resolve(id) {
  if (!id) return null;
  if (id === "me") return { type: "center" };
  const [, tid, iid] = id.split(":");
  const index = threads.findIndex((th) => th.id === tid);
  const th = threads[index];
  if (!th) return null;
  if (!iid) return { type: "thread", th, index };
  for (const st of STAGES) {
    const item = (th[st.key] || []).find((it) => it.id === iid);
    if (item) return { type: "item", th, index, st, item };
  }
  return null;
}

/* everything of one kind, in map order, so a card can step to the next */
function siblings(sel) {
  if (sel.type === "thread") return threads.map((th) => ({ id: `t:${th.id}`, label: th.title }));
  if (sel.type === "item")
    return threads.flatMap((th) => (th[sel.st.key] || []).map((it) => ({ id: `t:${th.id}:${it.id}`, label: it.label })));
  return [];
}

/* no picture yet: a quiet panel with the item's own map symbol */
function CardPicture({ src, shape, num }) {
  if (src) return <img className="mm-card-img" src={src} alt="" />;
  return (
    <div className="mm-card-img mm-card-ph" aria-hidden="true">
      <svg viewBox="-20 -20 40 40">
        {shape ? <Shape shape={shape} size={9} className="mm-card-ph-mark" /> : <circle r={8} className="mm-card-ph-mark" />}
        {num && (
          <text y={3.5} textAnchor="middle" className="mm-card-ph-num">
            {num}
          </text>
        )}
      </svg>
    </div>
  );
}

function InfoCard({ id, mode, visitor, onClose, onPick }) {
  const sel = resolve(id);
  if (!sel) return null;

  const list = siblings(sel);
  const at = list.findIndex((x) => x.id === id);
  const next = list.length > 1 ? list[(at + 1) % list.length] : null;
  const kind = sel.type === "thread" ? "thread" : sel.type === "item" ? sel.st.one.toLowerCase() : "";

  let content;
  if (sel.type === "center") {
    const total = threads.reduce((n, th) => n + STAGES.reduce((m, st) => m + (th[st.key] || []).length, 0), 0);
    content = (
      <>
        <h3 className="mm-card-h">
          {mindMapOwner.name}. <span>A working map of what I notice, measure and try next.</span>
        </h3>
        <dl className="mm-card-facts">
          <div>
            <dt>{pad2(threads.length)} threads</dt>
            <dd>Each one a question I'm working through.</dd>
          </div>
          <div>
            <dt>{total} notes</dt>
            <dd>Observations, data and next steps.</dd>
          </div>
        </dl>
        <p className="mm-card-body">{mindMapOwner.intro}</p>
        <ul className="mm-card-rows">
          {threads.map((th, i) => (
            <li key={th.id}>
              <button onClick={() => onPick(`t:${th.id}`)}>
                <span>{pad2(i + 1)}</span>
                {th.title}
              </button>
            </li>
          ))}
        </ul>
      </>
    );
  } else if (sel.type === "thread") {
    const { th, index } = sel;
    content = (
      <>
        <h3 className="mm-card-h">
          {th.title}. <span>{th.question}</span>
        </h3>
        {(th.writeup || []).map((p, i) => (
          <p key={i} className="mm-card-body">
            {p}
          </p>
        ))}
        <CardPicture src={th.image} num={index + 1} />
        <ThreadComments threadId={th.id} visitor={visitor} />
      </>
    );
  } else {
    const { th, st, item } = sel;
    const points = item.points?.length ? item.points : item.note ? [item.note] : [];
    content = (
      <>
        <h3 className="mm-card-h">
          {item.value && <b className="mm-card-value">{item.value} </b>}
          {item.label}. <span>{st.one} from {th.title}.</span>
        </h3>

        {st.kind === "data" ? (
          <>
            {item.links?.length ? (
              <ul className="mm-card-rows">
                {item.links.map((l) => (
                  <li key={l.url}>
                    <a href={l.url} target="_blank" rel="noreferrer noopener">
                      {l.label}
                      <i aria-hidden="true">↗</i>
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              item.note && <p className="mm-card-body">{item.note}</p>
            )}
            {item.images?.length ? (
              <div className={`mm-card-gallery${item.images.length === 1 ? " is-one" : ""}`}>
                {item.images.map((src) => (
                  <img key={src} src={src} alt="" />
                ))}
              </div>
            ) : (
              item.image && <CardPicture src={item.image} />
            )}
          </>
        ) : (
          <>
            <ol className="mm-card-points">
              {points.map((pt, i) => (
                <li key={i}>
                  <span>{pad2(i + 1)}</span>
                  {pt}
                </li>
              ))}
            </ol>
            {st.kind === "next" && <p className="mm-card-state">{item.done ? "Done" : "In progress"}</p>}
          </>
        )}
      </>
    );
  }

  return (
    <aside key={id} className={`mm-card${mode === "sheet" ? " is-sheet" : ""}`} aria-label="Selected note" aria-live="polite">
      <button className="mm-card-close" onClick={onClose} aria-label="Close card">
        <X size={14} strokeWidth={1.6} />
      </button>
      <div className="mm-card-scroll">{content}</div>
      <footer className="mm-card-foot">
        {sel.type === "center" ? (
          <>
            <span className="mm-card-foot-name">
              <small>Start with</small>
              {threads[0]?.title}
            </span>
            <button className="mm-card-pill" onClick={() => onPick(`t:${threads[0].id}`)}>
              Open thread
            </button>
          </>
        ) : next ? (
          <>
            <span className="mm-card-foot-name">
              <small>Next {kind}</small>
              {next.label}
            </span>
            <button className="mm-card-pill" onClick={() => onPick(next.id)}>
              See next {kind} →
            </button>
          </>
        ) : (
          sel.type === "item" && (
            <button className="mm-card-pill" onClick={() => onPick(`t:${sel.th.id}`)}>
              Back to {sel.th.title}
            </button>
          )
        )}
      </footer>
    </aside>
  );
}

/* ----------------------------------------------------------------
   left: the glass pill — a hello, the sign-up, then a recommendation
---------------------------------------------------------------- */

const VISITOR_KEY = "mindmap:visitor:v1";
function loadVisitor() {
  try {
    const v = JSON.parse(localStorage.getItem(VISITOR_KEY) || "null");
    return v && v.name && v.role ? v : null;
  } catch {
    return null;
  }
}
function saveVisitor(v) {
  try {
    if (v) localStorage.setItem(VISITOR_KEY, JSON.stringify(v));
    else localStorage.removeItem(VISITOR_KEY);
  } catch {
    /* storage blocked: remembered for this visit only */
  }
}

/* the seven lights from the dashboard card: still until the pointer
   comes onto the pill, then they chase; all lit once you've connected */
function Orbit({ lit, size = 96 }) {
  return (
    <span className={`mm-orbit${lit ? " is-lit" : ""}`} style={{ width: size, height: size }} aria-hidden="true">
      {Array.from({ length: 7 }).map((_, i) => (
        <span
          key={i}
          style={{
            transform: `rotate(${(i * 360) / 7}deg) translateY(-${size * 0.27}px)`,
            animationDelay: lit ? `${i * 90}ms` : `${(i * 1.4) / 7}s`,
          }}
        />
      ))}
    </span>
  );
}

/* the button: a brushed silver plate with its word engraved round the
   rim, and a domed centre that rises out of it */
function ConnectDisc({ done, busy, failed, onClick, label }) {
  const pathId = useId();
  const engraveId = `mm-engrave-${pathId.replace(/[^a-z0-9]/gi, "")}`;
  const word = done ? "CONNECTED" : busy ? "CONNECTING" : failed ? "TRY AGAIN" : "CONNECT";
  const ring = Array.from({ length: 4 }, () => `${word} + `).join("");
  const inner = (
    <>
      <svg className="mm-disc-ring" viewBox="0 0 200 200" aria-hidden="true">
        <defs>
          <path id={pathId} d="M 23,100 a 77,77 0 1,1 154,0 a 77,77 0 1,1 -154,0" />
          {/* engraving: each letter is a cut. Its upper wall falls into
              shadow inside the letter, and the lower lip of the cut catches
              light just outside it */}
          <filter id={engraveId} x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
            <feOffset in="SourceAlpha" dy="1" result="down" />
            <feComposite in="SourceAlpha" in2="down" operator="out" result="topWall" />
            <feGaussianBlur in="topWall" stdDeviation="0.45" result="topWallSoft" />
            <feFlood floodColor="#000" floodOpacity="0.78" />
            <feComposite in2="topWallSoft" operator="in" result="shade" />
            <feComposite in="shade" in2="SourceAlpha" operator="in" result="innerShade" />
            <feOffset in="SourceAlpha" dy="0.7" result="lipDown" />
            <feComposite in="lipDown" in2="SourceAlpha" operator="out" result="lipEdge" />
            <feFlood floodColor="#fff" floodOpacity="0.92" />
            <feComposite in2="lipEdge" operator="in" result="lip" />
            <feMerge>
              <feMergeNode in="lip" />
              <feMergeNode in="SourceGraphic" />
              <feMergeNode in="innerShade" />
            </feMerge>
          </filter>
        </defs>
        <circle cx="100" cy="100" r="95" className="mm-disc-groove" />
        <circle cx="100" cy="100" r="66" className="mm-disc-groove" />
        {/* the light that rises inside the cuts on hover, kept behind them */}
        <text className="mm-disc-glow">
          <textPath href={`#${pathId}`} textLength="478" lengthAdjust="spacing">
            {ring}
          </textPath>
        </text>
        <text className="mm-disc-cut" filter={`url(#${engraveId})`}>
          <textPath href={`#${pathId}`} textLength="478" lengthAdjust="spacing">
            {ring}
          </textPath>
        </text>
      </svg>
      <span className="mm-disc-dome" aria-hidden="true" />
    </>
  );
  if (done && onClick)
    return (
      <button type="button" className="mm-disc is-done" onClick={onClick} aria-label={label || "Connected"}>
        {inner}
      </button>
    );
  return done ? (
    <span className="mm-disc is-done" role="img" aria-label="Connected">
      {inner}
    </span>
  ) : (
    <button type="submit" className="mm-disc" disabled={busy} aria-label={failed ? `Connect failed: ${failed}` : "Connect"} title={failed || undefined}>
      {inner}
    </button>
  );
}

/* on large screens the sentence shrinks until it fits between the
   lights and the button, so the pill never scrolls */
function useFitText(boxRef, deps) {
  useLayoutEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const fit = () => {
      const txt = box; // sizes inside are in em, so the whole block scales
      txt.style.fontSize = "";
      let size = parseFloat(getComputedStyle(txt).fontSize);
      while (box.scrollHeight > box.clientHeight + 1 && size > 12) {
        size -= 0.5;
        txt.style.fontSize = `${size}px`;
      }
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/* "a designer", "an engineer" */
const article = (word) => {
  const w = String(word).trim().toLowerCase();
  /* vowels that sound like "you" or "one" take "a": a UX designer, a university student */
  if (/^(ux|ui|uni|use|usu|eu|one)/.test(w)) return "a";
  return /^[aeiou]/.test(w) ? "an" : "a";
};

/* which thread to recommend for what someone typed they are */
function threadFor(roleText) {
  const text = String(roleText || "").toLowerCase();
  const hit = visitorRoles.find((r) => r.words.some((w) => text.includes(w)));
  const id = hit ? hit.thread : null;
  return threads.find((th) => th.id === id) || [...threads].sort((a, b) => (a.updated < b.updated ? 1 : -1))[0];
}

function Welcome({ visitor, onConnect, onForget, onPick, onClose }) {
  const first = mindMapOwner.name.split(" ")[0];
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState("");
  const [missing, setMissing] = useState([]);
  const [collapsed, setCollapsed] = useState(() => window.matchMedia(COMPACT).matches);
  const textBox = useRef(null);
  useFitText(textBox, [visitor, name, role, email]);

  /* once connected the pill folds down to its button in the bottom-left
     corner: straight away for a returning visitor, after a while for
     someone who has just connected (unless they reopened it). The sidebar
     keeps its width, so the map never shifts while the pill folds. */
  const [docked, setDocked] = useState(() => !!visitor);
  const [reopened, setReopened] = useState(false);
  /* the first fold after connecting opens the thread the note suggested */
  const suggested = useRef(!!visitor);
  const rec = visitor && threadFor(visitor.role);
  /* read through a ref so the fold timer isn't restarted by every re-render */
  const pickRec = useRef(null);
  pickRec.current = () => rec && onPick(`t:${rec.id}`);
  const dock = useCallback(() => {
    setDocked(true);
    /* on a phone the open pill sits over the map: fold it back to the bar */
    setCollapsed(true);
    if (!suggested.current) {
      suggested.current = true;
      pickRec.current();
    }
  }, []);
  const undock = () => {
    setReopened(true);
    setDocked(false);
    setCollapsed(false);
  };
  useEffect(() => {
    if (!visitor) {
      setDocked(false);
      setReopened(false);
      suggested.current = false;
      return;
    }
    if (docked || reopened) return;
    const t = setTimeout(dock, 12000);
    return () => clearTimeout(t);
  }, [visitor, docked, reopened, dock]);

  const submit = async (e) => {
    e.preventDefault();
    /* read the form itself too: browser autofill doesn't always tell React */
    const fd = new FormData(e.currentTarget);
    const n = String(fd.get("name") || name).trim();
    const r = String(fd.get("role") || role).trim();
    const m = String(fd.get("email") || email).trim();
    const gaps = [!n && "name", !r && "role", !validEmail(m) && "email"].filter(Boolean);
    setMissing(gaps);
    if (gaps.length) {
      e.currentTarget.querySelector(`[name="${gaps[0]}"]`)?.focus();
      return;
    }
    setBusy(true);
    setFailed("");
    try {
      await subscribe(m, website, { name: n, role: r });
      onConnect({ name: n.slice(0, 80), role: r.slice(0, 40) });
    } catch (err) {
      setFailed(err.message);
    } finally {
      setBusy(false);
    }
  };

  const blank = (id) => `mm-blank${missing.includes(id) ? " is-missing" : ""}`;
  const edit = (id, set) => (e) => {
    set(e.target.value);
    if (missing.includes(id)) setMissing((cur) => cur.filter((x) => x !== id));
    if (failed) setFailed("");
  };

  const openRec = () => {
    /* on a phone the pill covers the map: fold it so the card shows */
    if (window.matchMedia(COMPACT).matches) setCollapsed(true);
    onPick(`t:${rec.id}`);
  };

  return (
    <aside className="mm-panel" data-collapsed={collapsed} data-docked={visitor && docked ? "true" : "false"}>
      <button type="button" className="bl-case-metal bl-case-back mm-back" onClick={onClose} aria-label="Back to the dashboard">
        <SilverArrow />
      </button>

      {visitor && (
        <div className="mm-dock" aria-hidden={!docked} inert={!docked}>
          <ConnectDisc done onClick={undock} label={`Connected as ${visitor.name}. Open the note`} />
        </div>
      )}

      <div className="mm-pill" data-done={visitor ? "true" : "false"} inert={visitor && docked ? true : undefined}>
        <span className="mm-pill-sheen" aria-hidden="true" />

        <div className="mm-pill-mini">
          <Orbit lit={!!visitor} size={34} />
          <span>{visitor ? `Hi ${visitor.name}` : `Hi! I'm ${first}`}</span>
          <button onClick={() => setCollapsed(!collapsed)} aria-expanded={!collapsed}>
            {collapsed ? (visitor ? "Open" : "Say hi") : "Close"}
          </button>
        </div>

        <div className="mm-pill-body">
          <Orbit lit={!!visitor} size={84} />

          {visitor ? (
            <div className="mm-say" role="status">
              <div className="mm-say-text" ref={textBox}>
                <p>
                  Hi <span className="mm-said">{visitor.name}</span>, as you are {article(visitor.role)}{" "}
                  <span className="mm-said">{visitor.role}</span>, I think you'll be really interested in the thread named{" "}
                  {rec ? (
                    <button type="button" className="mm-say-link" onClick={openRec}>
                      “{rec.title}”
                    </button>
                  ) : (
                    "on this map"
                  )}
                  . You can click it and leave a comment on it. Hope you have a good time.{" "}
                  <button type="button" className="mm-say-reset" onClick={onForget}>
                    Not you?
                  </button>
                </p>
              </div>
              <ConnectDisc done onClick={dock} label="Fold this away" />
            </div>
          ) : (
            <form className="mm-say" onSubmit={submit} noValidate>
              <div className="mm-say-text" ref={textBox}>
                <p>
                  Hi! I’m {first}, and you’re{" "}
                  <label className="mm-sr" htmlFor="mm-name">
                    Your name
                  </label>
                  <input
                    id="mm-name"
                    name="name"
                    className={blank("name")}
                    autoComplete="given-name"
                    maxLength={80}
                    placeholder="your name"
                    value={name}
                    onChange={edit("name", setName)}
                    data-filled={name ? "true" : "false"}
                  />
                  , {article(role || "x")}{" "}
                  <label className="mm-sr" htmlFor="mm-role">
                    What you are, for example designer or founder
                  </label>
                  <input
                    id="mm-role"
                    name="role"
                    className={blank("role")}
                    autoComplete="organization-title"
                    maxLength={40}
                    placeholder="designer"
                    value={role}
                    onChange={edit("role", setRole)}
                    data-filled={role ? "true" : "false"}
                  />
                  . This is my mind map. Click any node to explore a thread, along with the data and thinking behind it. Drop your email{" "}
                  <label className="mm-sr" htmlFor="mm-email">
                    Email address
                  </label>
                  <input
                    id="mm-email"
                    name="email"
                    className={`${blank("email")} mm-blank-email`}
                    type="email"
                    autoComplete="email"
                    maxLength={254}
                    placeholder="you@email.com"
                    value={email}
                    onChange={edit("email", setEmail)}
                    data-filled={email ? "true" : "false"}
                  />
{" "}
                  and we’re in touch for good; you’ll get a note every time I update a thread.
                </p>
              </div>
              <div className="mm-honeypot" aria-hidden="true">
                <label>
                  Website
                  <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
                </label>
              </div>
              <ConnectDisc busy={busy} failed={failed} />
            </form>
          )}
        </div>
      </div>
    </aside>
  );
}

/* ----------------------------------------------------------------
   comments on a thread's card
---------------------------------------------------------------- */

function timeAgo(iso) {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  return formatDate(String(iso).slice(0, 10));
}

function ThreadComments({ threadId, visitor }) {
  const [list, setList] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [name, setName] = useState(visitor?.name || "");
  const [body, setBody] = useState("");
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    listComments(threadId)
      .then((rows) => alive && setList(rows))
      .catch((err) => alive && (setLoadError(err.message), setList([])));
    return () => {
      alive = false;
    };
  }, [threadId]);

  const post = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const saved = await addComment(threadId, visitor?.name || name, body, website);
      setList((cur) => [saved, ...(cur || [])]);
      setBody("");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="mm-comments" aria-label="Comments">
      <p className="mm-comments-head">
        Comments <i>{list ? list.length : ""}</i>
      </p>

      <form className="mm-comment-form" onSubmit={post}>
        {visitor ? (
          <p className="mm-comment-as">
            Commenting as <b>{visitor.name}</b>
          </p>
        ) : (
          <>
            <label className="mm-sr" htmlFor={`mm-cn-${threadId}`}>
              Your name
            </label>
            <input id={`mm-cn-${threadId}`} placeholder="Your name" maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
          </>
        )}
        <label className="mm-sr" htmlFor={`mm-cb-${threadId}`}>
          Your comment
        </label>
        <textarea
          id={`mm-cb-${threadId}`}
          rows={3}
          maxLength={COMMENT_MAX}
          placeholder="What does this make you think of?"
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />
        <div className="mm-honeypot" aria-hidden="true">
          <label>
            Website
            <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
          </label>
        </div>
        {error && (
          <p className="mm-comment-error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" disabled={busy || !body.trim()}>
          {busy ? "Posting…" : "Post comment"}
        </button>
        {commentsAreLocal && <small>Local preview: comments stay in this browser.</small>}
      </form>

      {loadError && <p className="mm-comment-error">{loadError}</p>}
      {list && list.length > 0 && (
        <ul className="mm-comment-list">
          {list.map((c) => (
            <li key={c.id}>
              <p className="mm-comment-meta">
                <b>{c.name}</b> · {timeAgo(c.created_at)}
              </p>
              <p className="mm-comment-body">{c.body}</p>
            </li>
          ))}
        </ul>
      )}
      {list && list.length === 0 && !loadError && <p className="mm-comment-empty">No comments yet. Be the first.</p>}
    </section>
  );
}

/* ----------------------------------------------------------------
   the overlay
---------------------------------------------------------------- */

function useCardMode(ref) {
  const [mode, setMode] = useState("side");
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => setMode(el.clientWidth >= 700 ? "side" : "sheet");
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return mode;
}

export default function MindMap({ open, onClose }) {
  const [selected, setSelected] = useState(null);
  const [visitor, setVisitor] = useState(loadVisitor);
  const mapWrap = useRef(null);
  const cardMode = useCardMode(mapWrap);

  /* Escape closes the card before the dashboard closes the overlay */
  useEffect(() => {
    if (!open || !selected) return;
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      e.stopImmediatePropagation();
      setSelected(null);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open, selected]);

  const pick = (id) => setSelected((cur) => (cur === id ? null : id));

  return (
    <div className="mm" data-open={open ? "true" : "false"} aria-hidden={!open} inert={!open}>
      <div className="mm-sky" aria-hidden="true">
        {/* soft banks of mist drifting through the sky */}
        <span className="mm-fog mm-fog-a" />
        <span className="mm-fog mm-fog-b" />
        {MOTES.map((m, i) => (
          <span
            key={i}
            className="mm-mote"
            style={{
              left: `${m.x}%`,
              top: `${m.y}%`,
              width: m.s,
              height: m.s,
              "--o": m.o,
              animationDuration: `${m.d}s, ${m.t}s`,
              animationDelay: `${m.delay}s, ${m.delay / 2}s`,
            }}
          />
        ))}
      </div>

      <div className="mm-body">
        <Welcome
          visitor={visitor}
          onConnect={(v) => (saveVisitor(v), setVisitor(v))}
          onForget={() => (saveVisitor(null), setVisitor(null))}
          onPick={(id) => setSelected(id)}
          onClose={onClose}
        />
        <div className="mm-mapwrap" ref={mapWrap}>
          <SkyMap active={open} selectedId={selected} onPick={pick} onClear={() => setSelected(null)} cardMode={cardMode} />
          <InfoCard id={selected} mode={cardMode} visitor={visitor} onClose={() => setSelected(null)} onPick={(id) => setSelected(id)} />
        </div>
      </div>
    </div>
  );
}

export const mindMapThreadCount = threads.length;
