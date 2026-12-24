/* The About page's story as a line drawing on a 2D canvas. The value `s`
   (processScene.js) drives it:
     0 to 1  five blocks rise from a grid, one after another. The third is a
             tower, and the way through goes round and round it
     1 to 2  the blocks in the way sink; the three that matter become three
             cubes, joined by one line, and the middle one lights
     2 to 3  the lit cube opens into four sheets; each travels to its place
             in the row and unfolds into the outline of a widget */
const SANS = "'Neue Haas Grotesk Display Pro', 'Inter Tight', 'Helvetica Neue', Arial, sans-serif";

const C30 = Math.cos(Math.PI / 6), CUBE = 2.2, REACH = 2.49 * CUBE;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (x, a, b) => { const k = clamp((x - a) / (b - a)); return k * k * k * (k * (k * 6 - 15) + 10); };
const out = (x, a, b) => 1 - Math.pow(1 - clamp((x - a) / (b - a)), 3.2);
const lerp = (a, b, k) => a + (b - a) * k;
const white = (a) => `rgba(247,247,244,${a})`, yellow = (a) => `rgba(242,215,102,${a})`;
const mix = (k, a) => `rgba(${Math.round(lerp(247, 242, k))},${Math.round(lerp(247, 215, k))},${Math.round(lerp(244, 102, k))},${a})`;

/* the row, front to back: where each stands, how tall, and what it becomes */
const DEEP = 1.3, WIDE = 3, H3 = 4.7, FROM = [0, 1.95, 4.95, 7.95, 9.9]; // more room round the tower
const BLOCKS = [1.95, 0.85, H3, 0.85, 1.3].map((h, i) => {
  const z1 = -FROM[i], half = CUBE / 2, to = { 0: [0, REACH], 2: [0, 0], 4: [REACH, 0] }[i];
  return { h, x0: 0, x1: WIDE, z0: z1 - DEEP, z1, notch: { 0: 0.52, 2: 0.5 }[i], to: to && [to[0] - half, to[0] + half, to[1] - half, to[1] + half] };
});
const BACK = BLOCKS[4].z0;

/* the lit cube, painted once: light round its edge, dark inside, and three
   sheets showing through it */
function lamp() {
  const N = 640, cv = document.createElement("canvas"); cv.width = cv.height = N;
  const c = cv.getContext("2d"), R = N / 2 - 6, m = N / 2, hex = Array.from({ length: 6 }, (_, i) => [m + R * Math.sin((i * Math.PI) / 3), m - R * Math.cos((i * Math.PI) / 3)]);
  round(c, hex, R * 0.13); c.clip();
  // painted in chevrons, top to bottom: under each sheet it is dark, and it
  // warms towards the next sheet's front edge
  const DARK = [26, 20, 8], OLIVE = [92, 84, 50], WARM = [206, 158, 44], GOLD = [240, 200, 82], tone = (a, b, k) => a.map((n, q) => n + (b[q] - n) * clamp(k));
  const edges = [m - R * 1.02, m + R * 0.02, m + R * 0.47, m + R * 1.04], slope = 0.577; c.lineWidth = 2.6; c.lineJoin = "miter";
  for (let y = edges[0]; y < edges[3]; y += 1) {
    const b = y < edges[1] ? 0 : y < edges[2] ? 1 : 2, k = (y - edges[b]) / (edges[b + 1] - edges[b]);
    const col = b === 0 ? (k < 0.62 ? tone(WARM, OLIVE, k / 0.62) : tone(OLIVE, WARM, ((k - 0.62) / 0.38) ** 1.6 * 0.8)) : b === 1 ? tone(DARK, WARM, k ** 1.5) : tone(DARK, GOLD, k ** 1.25);
    c.strokeStyle = `rgb(${col.map(Math.round)})`; c.beginPath(); c.moveTo(0, y - m * slope); c.lineTo(m, y); c.lineTo(N, y - m * slope); c.stroke();
  }
  const side = c.createRadialGradient(m, m * 1.04, R * 0.3, m, m * 1.04, R * 0.98); side.addColorStop(0, "rgba(236,184,58,0)"); side.addColorStop(0.45, "rgba(236,184,58,0.22)"); side.addColorStop(1, "rgba(246,206,86,0.95)"); c.fillStyle = side; c.fillRect(0, 0, N, N);
  c.shadowColor = "rgba(250,214,92,1)"; c.strokeStyle = "rgba(246,210,92,0.95)";
  for (const [blur, width] of [[0.5, 0.05], [0.24, 0.03]]) { c.shadowBlur = R * blur; c.lineWidth = R * width; round(c, hex, R * 0.13); c.stroke(); }
  return cv;
}
function round(c, p, r) {
  c.beginPath();
  if (r < 0.6) { p.forEach((v, i) => (i ? c.lineTo(...v) : c.moveTo(...v))); c.closePath(); return; }
  const n = p.length, half = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  c.moveTo(...half(p[n - 1], p[0])); p.forEach((v, i) => c.arcTo(...v, ...half(v, p[(i + 1) % n]), r)); c.closePath();
}

/* closed shapes, all told the same way: how far the edge is from the middle,
   in SPOKES directions, so any one can turn into any other */
const SPOKES = 120;
const spokes = (pts) => Array.from({ length: SPOKES }, (_, n) => {
  const a = (n / SPOKES) * Math.PI * 2, dx = Math.cos(a), dy = Math.sin(a); let far = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x, y] = pts[i], [x2, y2] = pts[(i + 1) % pts.length], ex = x2 - x, ey = y2 - y, d = dx * ey - dy * ex; if (Math.abs(d) < 1e-9) continue;
    const k = (x * ey - y * ex) / d, j = (x * dy - y * dx) / d; if (k > 0 && j >= -1e-6 && j <= 1 + 1e-6) far = Math.max(far, k);
  }
  return far;
});
const rounded = (w, h, r) => { const o = []; for (const [sx, sy, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= 14; i++) { const a = ((a0 + i / 14) * Math.PI) / 2; o.push([sx * (w / 2 - r) + r * Math.cos(a), sy * (h / 2 - r) + r * Math.sin(a)]); } return o; };
const SHEET = spokes(rounded(1, 1, 0.13).map(([x, z]) => [(x - z) * C30, (x + z) / 2])); // one unit square, lying down

/* where each widget sits in the page, and its outline */
function places(host) {
  const row = host.parentElement?.querySelector(".hw-row"); if (!row) return [];
  return [...row.children].map((el) => {
    const w = el.offsetWidth, h = el.offsetHeight, card = el.firstElementChild, plate = card.querySelector("svg > path");
    let shape;
    if (card.classList.contains("hw-joined") && plate) { const box = plate.ownerSVGElement.viewBox.baseVal, len = plate.getTotalLength(), k = w / box.width; shape = Array.from({ length: 160 }, (_, i) => { const p = plate.getPointAtLength((i / 160) * len); return [(p.x - box.x) * k - w / 2, (p.y - box.y) * k - h / 2]; }); }
    else shape = rounded(w, h, card.classList.contains("hw-beats") ? Math.min(w, h) / 2 : h * 0.17);
    return { x: row.offsetLeft + el.offsetLeft - row.scrollLeft + w / 2, y: row.offsetTop + el.offsetTop + h / 2, edge: spokes(shape) };
  });
}

export function createDrawing(host) {
  const el = document.createElement("canvas"), c = el.getContext("2d"); el.className = "ps-drawing"; host.appendChild(el);
  const lit = lamp(), grid = document.createElement("canvas");
  let W = 1, H = 1, D = 1, F = null, clean = true, spots = null;

  /* ---- the frame: where the drawing sits, in both steps ---- */
  const resize = (w, h, dpr, from, room, wide) => {
    W = w; H = h; D = dpr; el.width = Math.round(W * D); el.height = Math.round(H * D);
    const cx = W / 2, cy = from + room / 2, span = W * (wide ? 0.72 : 0.88);
    F = { cx, cy, from, room, wide, one: { k: Math.min(room / 10.5, span / (wide ? 13.6 : 15.1)), ox: 7.7, oy: -2.5 }, two: { k: Math.min(room / 9.9, span / 13.4), ox: 0, oy: 0.6 * CUBE }, end: { k: Math.min(room / 9.9, span / 13.4) * 1.25, ox: 0, oy: -0.5 * CUBE } };
    F.small = clamp(H / 66, 10.5, 15) * (wide ? 1 : 0.95);
    // the ground: a grid that dies away towards its edges
    const k = F.one.k * D, g = grid.getContext("2d"), gw = (grid.width = Math.round(Math.min(W * 1.1, F.one.k * 24) * D)), gh = (grid.height = Math.round(F.one.k * 13 * D));
    g.strokeStyle = white(0.34); g.lineWidth = Math.max(1, D * 0.7);
    g.beginPath(); for (let i = -40; i <= 40; i++) { const x = gw / 2 + i * 2 * C30 * k * 0.725, L = gh; for (const q of [-1, 1]) { g.moveTo(x - q * L * C30 * 2, gh / 2 - L); g.lineTo(x + q * L * C30 * 2, gh / 2 + L); } } g.stroke();
    g.globalCompositeOperation = "destination-in"; g.translate(gw / 2, gh / 2); g.scale(gw / gh, 1); const m = g.createRadialGradient(0, 0, gh * 0.08, 0, 0, gh * 0.5); m.addColorStop(0, "#000"); m.addColorStop(0.55, "rgba(0,0,0,0.5)"); m.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = m; g.fillRect(-gw, -gh, gw * 2, gh * 2);
    clean = false; spots = null;
  };

  let v = { k: 1, ox: 0, oy: 0 };
  const P = (x, y, z) => [F.cx + (x - z - v.ox) * C30 * v.k, F.cy + ((x + z) / 2 - y - v.oy) * v.k];
  const line = (pts, color, width = 1.1, dash = null, shift = 0) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.strokeStyle = color; c.lineWidth = width; c.setLineDash(dash || []); c.lineDashOffset = shift; c.stroke(); };
  // the first part of a line, for drawing it on
  const part = (pts, k) => { let left = pts.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0) * k; const o = [pts[0]]; for (let i = 1; i < pts.length && left > 0; i++) { const [a, b] = [pts[i - 1], pts[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]), q = Math.min(1, left / d); o.push([lerp(a[0], b[0], q), lerp(a[1], b[1], q)]); left -= d; } return o; };
  const say = (text, x, y, size, color, align = "center", caps = true) => { c.font = `${caps ? 400 : 300} ${size}px ${SANS}`; c.textAlign = align; c.textBaseline = "middle"; if ("letterSpacing" in c) c.letterSpacing = caps ? `${size * 0.05}px` : `${size * -0.035}px`; c.fillStyle = color; c.fillText(caps ? text.toUpperCase() : text, x, y); };

  const inward = (p, q, by) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [p[0] + ((q[0] - p[0]) * by) / d, p[1] + ((q[1] - p[1]) * by) / d]; };
  /* one box: its faces hide what is behind, then its edges */
  const box = (b, y0, y1, o) => {
    const { x0, x1, z0, z1 } = b, T = [P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], G = [P(x0, y0, z0), P(x1, y0, z0), P(x1, y0, z1), P(x0, y0, z1)];
    const shell = [T[0], T[1], G[1], G[2], G[3], T[3]];
    c.globalAlpha = o.a;
    round(c, shell, o.r); if (o.solid > 0) { c.fillStyle = `rgba(17,17,19,${0.95 * o.solid})`; c.fill(); } if (o.tint) { c.fillStyle = o.tint; c.fill(); }
    if (o.top) { round(c, T, 0); c.fillStyle = o.top; c.fill(); }
    if (o.hatch > 0) for (let y = y0 + 0.2; y < y1 - 0.08; y += 0.3) line([P(x0, y, z1), P(x1, y, z1), P(x1, y, z0)], yellow(0.36 * o.hatch), 0.9);
    if (o.trim > 0) { line([P(x0, y1 - 0.2, z1), P(x1, y1 - 0.2, z1), P(x1, y1 - 0.2, z0)], white(0.36 * o.trim), 0.9); const z = lerp(z1, z0, 0.55); line([P(x1, y0, z), P(x1, y1, z)], o.hatch ? yellow(0.4 * o.trim) : white(0.36 * o.trim), 0.9); }
    const dash = o.dash > 0.02 ? [6, 5 * o.dash] : null;
    for (const p of [T[1], T[3], G[2]]) line([T[2], inward(p, T[2], o.r * 0.17)], o.dash > 0.02 ? mix(o.y, lerp(1, 0.5, o.dash)) : o.edge, 1.1, dash);
    round(c, shell, o.r); c.setLineDash([]); c.strokeStyle = o.edge; c.lineWidth = o.w || 1.25; c.lineJoin = "round"; c.stroke();
    c.globalAlpha = 1;
  };

  const draw = (s, t, mx, my) => {
    if (s <= 2 || s >= 3) spots = null; // measured afresh each time it opens
    if (s <= 0 || s >= 3) { if (!clean) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, el.width, el.height); clean = true; } return; }
    clean = false; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, el.width, el.height); c.setTransform(D, 0, 0, D, 0, 0); // whole pixels, so nothing builds up at the edge
    c.lineJoin = "round"; c.lineCap = "butt";
    const q = ease(s, 1.12, 1.66), go = ease(s, 2, 2.2);
    v = Object.fromEntries(["k", "ox", "oy"].map((n) => [n, lerp(lerp(F.one[n], F.two[n], q), F.end[n], go)]));
    v.ox -= (mx * 9) / v.k; v.oy += (my * 7) / v.k;
    const flow = -t * 13;

    // the ground
    const ground = out(s, 0.02, 0.5) * lerp(1, 0.42, q) * (1 - ease(s, 2.5, 2.75));
    c.globalAlpha = ground; const gs = 0.92 + 0.08 * out(s, 0.02, 0.5), gw = (grid.width / D) * gs, gh = (grid.height / D) * gs, gy = F.cy + F.one.k * 0.7; c.drawImage(grid, F.cx - gw / 2 + mx * 5, gy - gh / 2 - my * 4, gw, gh); c.globalAlpha = 1;

    /* step one's ground marks: the plot, and the way people take */
    const early = 1 - ease(s, 1.02, 1.2), plot = ease(s, 0.06, 0.4) * early;
    if (plot > 0) {
      const e = 0.32, plate = [P(WIDE + e, 0, e), P(WIDE + e, 0, BACK - e), P(-e, 0, BACK - e), P(-e, 0, e), P(WIDE + e, 0, e)];
      line(part(plate, plot), white(0.42 * early), 1);
      const b = BLOCKS[2], way = ease(s, 0.5, 0.86), lane = WIDE + 1.5, mid = (b.z0 + b.z1) / 2;
      line(part([P(lane, 0, 0.7), P(lane, 0, mid)], way), white(0.8 * early), 1.3, [7, 5], flow);
      line(part([P(lane, 0, mid), P(lane, 0, BACK - 1.6)], ease(s, 0.9, 1)), white(0.2 * early), 1.1, [3, 6], flow * 0.4);
      // round, and round, and round again
      [0.4, 0.9].forEach((d, i) => { const n = ease(s, 0.72 + i * 0.05, 0.9 + i * 0.05); if (n > 0) line(part([P(lane, 0, mid), P(WIDE + d, 0, mid), P(WIDE + d, 0, b.z0 - d * 1.05), P(-d, 0, b.z0 - d * 1.05), P(-d, 0, b.z1 + d * 1.05), P(WIDE + d, 0, b.z1 + d * 1.05), P(WIDE + d, 0, mid)], n), yellow((0.95 - i * 0.35) * early), 1.3, [7, 5], flow * (1.5 - i * 0.3)); });
    }

    /* step two's line, from cube to cube */
    const join = ease(s, 1.58, 1.9) * (1 - ease(s, 2, 2.1));
    if (join > 0) line(part([P(0, CUBE / 2, REACH), P(0, CUBE / 2, 0), P(REACH, CUBE / 2, 0)], ease(s, 1.58, 1.9)), yellow(0.85 * join), 1.3, [8, 6], flow * 1.2);

    /* the blocks, back to front */
    const glow = ease(s, 1.5, 1.84), away = ease(s, 2, 2.14);
    for (let i = 4; i >= 0; i--) {
      const b = BLOCKS[i], up = i === 2 ? out(s, 0.4, 0.78) : out(s, 0.12 + i * 0.06, 0.5 + i * 0.06), hero = i === 2;
      if (up <= 0) continue;
      if (!b.to) { const sink = ease(s, 1.02, 1.32); if (sink < 1) box(b, 0, b.h * up * (1 - sink) + 0.001, { a: Math.min(1, up * 3) * (1 - ease(sink, 0.55, 1)), solid: 1, edge: white(0.62), r: 0, trim: up * (1 - sink), y: 0 }); continue; }
      const m = q, B = { x0: lerp(b.x0, b.to[0], m), x1: lerp(b.x1, b.to[1], m), z0: lerp(b.z0, b.to[2], m), z1: lerp(b.z1, b.to[3], m) }, h = lerp(b.h * up, CUBE, m), y = hero ? ease(s, 0.68, 0.86) : 0, n = (b.notch || 0) && 1 - ease(s, 1.02, 1.2);
      const o = { a: Math.min(1, up * 3) * (hero ? 1 - ease(s, 2.12, 2.26) : 1 - away), solid: 1 - (hero ? 0 : 0.45 * m), r: 0.13 * CUBE * v.k * ease(m, 0.6, 1), edge: hero ? mix(y, 1) : white(lerp(0.95, 0.62, m)), y, dash: hero ? 0 : ease(m, 0.6, 1), hatch: hero ? y * (1 - ease(s, 1.05, 1.35)) : 0, trim: 1 - ease(s, 1.02, 1.2), tint: hero ? yellow(0.085 * y * (1 - glow)) : white(0.05 * m), top: hero && y ? yellow(0.09 * y * (1 - glow)) : null };
      if (n > 0.01 && b.notch) {
        const cut = h * b.notch, g = 0.17 * n, i0 = 0.13 * n;
        box(B, 0, cut - g / 2, o); box({ x0: B.x0 + i0, x1: B.x1 - i0, z0: B.z0 + i0, z1: B.z1 - i0 }, cut - g / 2, cut + g / 2, { ...o, hatch: 0, trim: 0, top: null }); box(B, cut + g / 2, h, o);
      } else box(B, 0, h, o);
      if (!hero) continue;
      if (glow > 0 && o.a > 0) { // the light comes on inside it
        const [x, yy] = P(0, CUBE / 2, 0), R = CUBE * v.k * (640 / 628), at = ease(m, 0.9, 1);
        c.globalAlpha = glow * o.a * at; const halo = c.createRadialGradient(x, yy, R * 0.5, x, yy, R * 2.3); halo.addColorStop(0, yellow(0.1 + 0.02 * Math.sin(t * 1.6))); halo.addColorStop(1, yellow(0)); c.fillStyle = halo; c.fillRect(x - R * 2.4, yy - R * 2.4, R * 4.8, R * 4.8); c.drawImage(lit, x - R, yy - R, R * 2, R * 2); c.globalAlpha = 1;
        const ring = ease(s, 1.74, 1.94) * (1 - away), r2 = CUBE * v.k * lerp(1.05, 1.26, ring); round(c, Array.from({ length: 6 }, (_, j) => [x + r2 * Math.sin((j * Math.PI) / 3), yy - r2 * Math.cos((j * Math.PI) / 3)]), r2 * 0.13); c.setLineDash([8, 6]); c.lineDashOffset = -flow * 0.5; c.strokeStyle = white(0.4 * ring); c.lineWidth = 1.1; c.stroke();
      }
      // brackets on its corners, and the line that reads its height
      const note = ease(s, 0.84, 0.98) * early;
      if (note > 0) {
        const L = 0.34, e = 0.2, H0 = h + 0.02; for (const [x, z, dx, dz] of [[B.x0 - e, B.z0 - e, L, L], [B.x1 + e, B.z0 - e, -L, L], [B.x0 - e, B.z1 + e, L, -L]]) line([P(x + dx, H0, z), P(x, H0, z), P(x, H0, z + dz)], yellow(note), 1.2);
        const lv = h * (0.74 + 0.1 * Math.sin(t * 0.7)), end = P(B.x1, lv, B.z0); line([P(B.x0, lv, B.z1), P(B.x1, lv, B.z1), end], white(note), 1.5);

      }
    }

    /* step three: the cube comes apart into sheets, and each finds its place */
    if (s > 2.06) {
      spots ||= places(host);
      const [x0, y0] = P(0, CUBE / 2, 0), side = CUBE * v.k, spread = ease(s, 2.14, 2.42), high = (i) => (i / 3 - 0.5) * side * lerp(0.94, 1.62, spread);
      const seen = ease(s, 2.08, 2.2), ties = ease(s, 2.2, 2.34) * (1 - ease(s, 2.4, 2.48));
      const sheet = (i) => {
        const go = ease(s, 2.4 + i * 0.035, 2.68 + i * 0.035), to = spots[i] || { x: x0, y: y0, edge: SHEET.map((r) => r * side) };
        const x = lerp(x0, to.x, go), y = lerp(y0 - high(i), to.y, go), turn = ease(go, 0.1, 0.95), a = seen * (1 - ease(s, 2.84, 2.98));
        c.beginPath(); for (let n = 0; n < SPOKES; n++) { const q = (n / SPOKES) * Math.PI * 2, r = lerp(SHEET[n] * side, to.edge[n], turn); c.lineTo(x + Math.cos(q) * r, y + Math.sin(q) * r); } c.closePath();
        c.setLineDash([]); c.fillStyle = `rgba(17,17,19,${0.62 * a})`; c.fill(); c.fillStyle = yellow(0.12 * a * (1 - go)); c.fill();
        c.strokeStyle = mix(i ? 1 - go : 1, a); c.lineWidth = 1.3; c.stroke();
      };
      for (let i = 0; i < 4; i++) {
        sheet(i);
        // dashed lines hold the sheets together until they leave
        if (ties > 0 && i < 3) for (const px of [-0.8, 0, 0.8]) { const x = x0 + px * side, dy = px ? 0 : side * 0.46; line([[x, y0 - high(i) + dy], [x, y0 - high(i + 1) + dy]], yellow(0.7 * ties), 1.1, [6, 5]); }
      }
    }

    /* numbered tags along the way */
    BLOCKS.forEach((b, i) => {
      const a = ease(s, 0.42 + i * 0.07, 0.6 + i * 0.07) * early; if (a <= 0) return;
      const [x, y] = P(WIDE + 2.35, 0, (b.z0 + b.z1) / 2), r = F.small * 0.98 * (0.7 + 0.3 * a), on = i === 2 ? ease(s, 0.7, 0.86) : 0;
      c.globalAlpha = a; c.beginPath(); c.roundRect(x - r, y - r, r * 2, r * 2, r * 0.42); c.setLineDash([]); c.fillStyle = on > 0.5 ? "#F2D766" : "rgba(17,17,19,0.95)"; c.fill(); c.strokeStyle = on > 0.5 ? "#F2D766" : white(0.26); c.lineWidth = 1; c.stroke();
      say(String(i + 1), x, y + 0.5, F.small, on > 0.5 ? "#141413" : white(i > 2 ? 0.45 : 1)); c.globalAlpha = 1;
    });

    /* step two's names, hung from dashed lines */
    const names = ease(s, 1.78, 1.96) * (1 - ease(s, 2, 2.08));
    if (names > 0) {
      const drop = (x, y0, y1, text, size, color) => { const [px, a] = [F.cx + (x - v.ox) * C30 * v.k, F.cy + (y0 - v.oy) * v.k], b = F.cy + (y1 - v.oy) * v.k; line(part([[px, a], [px, b]], names), white(0.4 * names), 1.1, [6, 5]); say(text, px, b + size * 1.5, size, color); };
      const u = CUBE; drop(0, u * 0.86, u * 1.22, "One clear step", F.small * (F.wide ? 1.32 : 1.05), white(names));
      drop(-REACH, u * 1.86, u * 2.26, "Start", F.small, white(0.8 * names)); drop(REACH, u * 1.86, u * 2.26, "Done", F.small, white(0.8 * names));
    }

    /* the figure in the corner */
    const fig = ease(s, 0.55, 0.8) * (1 - ease(s, 1.03, 1.22));
    if (fig > 0) {
      const big = F.small * (F.wide ? 5.4 : 4), x = F.cx - (F.wide ? F.one.k * 7.4 + F.small * 3 : W * 0.42), y = F.from + F.small * 0.6 + (1 - fig) * 8;
      c.globalAlpha = fig; say("3", x - big * 0.05, y + big * 0.4, big, white(1), "left", false);
      c.font = `400 ${F.small * 1.12}px ${SANS}`; if ("letterSpacing" in c) c.letterSpacing = "0px"; c.fillStyle = white(0.62); ["Most people", "turn back here"].forEach((l, i) => c.fillText(l, x, y + big * 1.08 + i * F.small * 1.5)); c.globalAlpha = 1;
    }
  };
  return { resize, draw, stop: () => el.remove() };
}
