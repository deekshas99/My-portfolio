import React, { useEffect, useRef, useState } from "react";

/* ------------------------------------------------------------------ *
 * The custom cursor, like a design tool's: a thin crosshair right on the
 * pointer with a small message in a chip beside it. Over anything
 * you can press, four corner brackets snap round it; pressing pulls them
 * in. The lines invert what is under them, so they read on the paper and
 * the film alike. Mouse and trackpad only: touch screens keep their own
 * behaviour, and the system cursor comes back over text fields.
 * ------------------------------------------------------------------ */
const PRESSABLE = 'a, button, [role="button"], label, summary, select, .bl-card, [data-cursor="press"]';
const TEXTY = 'input:not([type="range"]):not([type="checkbox"]):not([type="radio"]), textarea, [contenteditable="true"]';
// what the chip says: a hint for whatever is under the pointer, and when
// nothing is, a few lines that take turns. Put data-cursor-msg on any
// element to give it its own words
const IDLE = ["Hi, I'm Deeksha", "Designer who codes", "Have a look around", "Open to work", "Made by hand, in code"];
function msgFor(el) {
  const own = el.closest("[data-cursor-msg]");
  if (own) return own.getAttribute("data-cursor-msg");
  if (el.matches(".bl-music")) return el.getAttribute("data-on") === "true" ? "Hush the music" : "Play the music";
  if (el.matches(".bl-card")) return "Open project";
  const label = (el.getAttribute("aria-label") || "").toLowerCase();
  if (label.startsWith("copy email")) return "Copy my email";
  if (label.includes("close")) return "Close";
  const href = el.getAttribute("href") || "";
  if (href.startsWith("mailto:")) return "Write to me";
  if (el.hasAttribute("download")) return "Grab my resume";
  if (/linkedin\.com/.test(href)) return "Say hi on LinkedIn";
  if (/(x|twitter)\.com/.test(href)) return "Follow me on X";
  if (/^https?:/.test(href) && !href.startsWith(window.location.origin)) return "Opens in a new tab";
  const text = (el.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
  if (text.startsWith("about me")) return "Who I am";
  if (text.startsWith("my work")) return "What I've made";
  if (text.startsWith("see my work")) return "Things I've built";
  const words = el.getAttribute("aria-label") || text;
  return words && words.length <= 22 ? words.charAt(0).toUpperCase() + words.slice(1) : "Click";
}

export function CustomCursor() {
  const root = useRef(null);
  const cross = useRef(null);
  const chip = useRef(null);
  const frame = useRef(null);
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return undefined;
    const site = root.current?.closest(".bl-site");
    let x = -100, y = -100, raf = 0, shown = false, target = null, idle = 0;
    const say = (m) => { if (chip.current && chip.current.textContent !== m) chip.current.textContent = m; };
    say(IDLE[0]);
    const turn = setInterval(() => { if (!target) { idle += 1; say(IDLE[idle % IDLE.length]); } }, 3200);
    const draw = () => {
      raf = 0;
      if (cross.current) cross.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (chip.current) {
        chip.current.style.transform = `translate3d(${x + 14}px, ${y + 14}px, 0)`;
      }
      const f = frame.current;
      if (f) {
        if (target && target.isConnected) {
          const r = target.getBoundingClientRect();
          f.style.left = `${r.left - 5}px`;
          f.style.top = `${r.top - 5}px`;
          f.style.width = `${r.width + 10}px`;
          f.style.height = `${r.height + 10}px`;
          f.dataset.on = "true";
        } else {
          f.dataset.on = "false";
        }
      }
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(draw); };
    const setMode = (m) => root.current?.setAttribute("data-mode", m);
    const move = (e) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      x = e.clientX; y = e.clientY;
      if (!shown) {
        shown = true;
        site?.setAttribute("data-cursor", "on");
        root.current?.setAttribute("data-shown", "true");
      }
      const t = e.target instanceof Element ? e.target : null;
      const press = t?.closest(PRESSABLE) || null;
      if (press !== target || press) say(press ? msgFor(press) : IDLE[idle % IDLE.length]);
      target = press;
      setMode(t?.closest(TEXTY) ? "text" : press ? "press" : "rest");
      kick();
    };
    const leave = () => { shown = false; root.current?.setAttribute("data-shown", "false"); };
    const down = () => root.current?.setAttribute("data-down", "true");
    const up = () => root.current?.setAttribute("data-down", "false");
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down, { passive: true });
    window.addEventListener("pointerup", up, { passive: true });
    window.addEventListener("scroll", kick, { passive: true, capture: true });
    document.documentElement.addEventListener("mouseleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(turn);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("scroll", kick, { capture: true });
      document.documentElement.removeEventListener("mouseleave", leave);
      site?.removeAttribute("data-cursor");
    };
  }, []);
  return (
    <div className="bl-cur" ref={root} aria-hidden="true">
      <style>{`
        @media (pointer: fine) {
          .bl-site[data-cursor="on"], .bl-site[data-cursor="on"] * { cursor:none !important; }
          .bl-site[data-cursor="on"] :is(${TEXTY}) { cursor:text !important; }
        }
        /* no box of its own (a box would keep the blend from reaching the page): each piece is fixed on its own */
        .bl-cur { display:contents; }
        .bl-cur > div { position:fixed; z-index:2147483000; pointer-events:none; }
        .bl-cur:not([data-shown="true"]) > div, .bl-cur[data-mode="text"] > div { visibility:hidden; }
        @media (pointer: coarse) { .bl-cur { display:none; } }
        /* the crosshair: four hairlines round an open centre and a point in it, in white set to
           difference, so it shows dark on the paper and light on the film */
        .bl-cur-x { left:0; top:0; width:0; height:0; mix-blend-mode:difference; }
        .bl-cur-x i { position:absolute; background:#fff; transition:transform 180ms cubic-bezier(.22,.72,.24,1); }
        .bl-cur-x i:nth-child(1) { left:-0.75px; top:-14px; width:1.5px; height:9px; }
        .bl-cur-x i:nth-child(2) { left:-0.75px; top:5px;  width:1.5px; height:9px; }
        .bl-cur-x i:nth-child(3) { top:-0.75px; left:-14px; height:1.5px; width:9px; }
        .bl-cur-x i:nth-child(4) { top:-0.75px; left:5px;  height:1.5px; width:9px; }
        .bl-cur-x b { position:absolute; left:-1.5px; top:-1.5px; width:3px; height:3px; background:#fff; }
        .bl-cur[data-mode="press"] .bl-cur-x i:nth-child(1) { transform:translateY(-3px); }
        .bl-cur[data-mode="press"] .bl-cur-x i:nth-child(2) { transform:translateY(3px); }
        .bl-cur[data-mode="press"] .bl-cur-x i:nth-child(3) { transform:translateX(-3px); }
        .bl-cur[data-mode="press"] .bl-cur-x i:nth-child(4) { transform:translateX(3px); }
        /* the message: a small dark chip in the dot font, lit yellow */
        .bl-cur-chip {
          left:0; top:0; padding:3px 6px 2px; border-radius:3px; white-space:pre;
          font-family:"Doto", ui-monospace, monospace; font-size:10px; font-weight:800; letter-spacing:0.02em; line-height:1.2;
          color:#F2D766; background:rgba(20,19,15,0.88);
          box-shadow:0 0 0 1px rgba(255,255,255,0.12), 0 4px 10px -4px rgba(0,0,0,0.5);
          transition:opacity 160ms ease;
        }
        /* the brackets that snap round whatever you can press */
        .bl-cur-frame {
          left:0; top:0; width:0; height:0; opacity:0; mix-blend-mode:difference;
          transition:left 160ms cubic-bezier(.22,.72,.24,1), top 160ms cubic-bezier(.22,.72,.24,1),
            width 160ms cubic-bezier(.22,.72,.24,1), height 160ms cubic-bezier(.22,.72,.24,1), opacity 140ms ease, transform 140ms ease;
        }
        .bl-cur-frame[data-on="true"] { opacity:1; }
        .bl-cur[data-down="true"] .bl-cur-frame { transform:scale(0.96); }
        .bl-cur-frame i { position:absolute; width:9px; height:9px; border:0 solid #fff; }
        .bl-cur-frame i:nth-child(1) { left:0; top:0; border-left-width:1.5px; border-top-width:1.5px; }
        .bl-cur-frame i:nth-child(2) { right:0; top:0; border-right-width:1.5px; border-top-width:1.5px; }
        .bl-cur-frame i:nth-child(3) { left:0; bottom:0; border-left-width:1.5px; border-bottom-width:1.5px; }
        .bl-cur-frame i:nth-child(4) { right:0; bottom:0; border-right-width:1.5px; border-bottom-width:1.5px; }
        @media (prefers-reduced-motion: reduce) { .bl-cur-frame { transition:opacity 140ms ease; } }
      `}</style>
      <div className="bl-cur-frame" ref={frame}><i /><i /><i /><i /></div>
      <div className="bl-cur-x" ref={cross}><i /><i /><i /><i /><b /></div>
      <div className="bl-cur-chip" ref={chip} />
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Background music, made in the browser (no audio file): a quiet techy
 * loop at 100 BPM. A sawtooth arpeggio runs in sixteenths through a
 * resonant filter that slowly opens and closes, with a ping-pong echo;
 * under it a sub-bass pulse, a soft kick, light offbeat hats and a dark
 * pad, over four chords (Am, F, C, G), two bars each. Browsers only allow
 * sound after a press, so it fades in on the first click or key anywhere;
 * the disc beside the contact turns it off and on, and the choice is
 * remembered.
 * ------------------------------------------------------------------ */
const MUSIC_KEY = "bl-music";
const VOLUME = 0.42;
const BPM = 100;
const STEP = 60 / BPM / 4; // a sixteenth
const CHORDS = [
  { root: 33, tones: [57, 60, 64, 67] }, // Am7
  { root: 29, tones: [53, 57, 60, 64] }, // Fmaj7
  { root: 36, tones: [55, 60, 64, 67] }, // C
  { root: 31, tones: [55, 59, 62, 67] }, // G
];
// which chord tone the arp plays on each sixteenth (4+ = an octave up)
const ARP = [0, 2, 1, 3, 2, 4, 3, 1, 0, 2, 5, 3, 2, 6, 1, 3];
const hz = (m) => 440 * 2 ** ((m - 69) / 12);

class Ambient {
  constructor() {
    this.ctx = null;
    this.playing = false;
    this.timer = 0;
    this.step = 0;
    this.next = 0;
  }
  setup() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    const ctx = (this.ctx = new AC());
    // everything meets in a gentle compressor, so it can be louder without peaks
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -20;
    comp.ratio.value = 3;
    comp.attack.value = 0.01;
    comp.release.value = 0.25;
    comp.connect(ctx.destination);
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(comp);
    // a short bright room
    const len = Math.floor(ctx.sampleRate * 2.6);
    const imp = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = imp.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 4;
    }
    this.verb = ctx.createConvolver();
    this.verb.buffer = imp;
    const wet = ctx.createGain();
    wet.gain.value = 0.35;
    this.verb.connect(wet).connect(this.master);
    // the ping-pong echo, three sixteenths apart, darkening as it repeats
    const merger = ctx.createChannelMerger(2);
    const dl = ctx.createDelay(1), dr = ctx.createDelay(1);
    dl.delayTime.value = dr.delayTime.value = STEP * 3;
    const fb = ctx.createGain();
    fb.gain.value = 0.38;
    const dark = ctx.createBiquadFilter();
    dark.type = "lowpass";
    dark.frequency.value = 2400;
    this.echo = ctx.createGain();
    this.echo.connect(dl);
    dl.connect(dr);
    dr.connect(dark).connect(fb).connect(dl);
    dl.connect(merger, 0, 0);
    dr.connect(merger, 0, 1);
    const echoOut = ctx.createGain();
    echoOut.gain.value = 0.45;
    merger.connect(echoOut).connect(this.master);
    // the arp's filter, sweeping slowly
    this.arpF = ctx.createBiquadFilter();
    this.arpF.type = "lowpass";
    this.arpF.frequency.value = 1500;
    this.arpF.Q.value = 7;
    const lfo = ctx.createOscillator();
    const lfoAmt = ctx.createGain();
    lfo.frequency.value = 0.07;
    lfoAmt.gain.value = 1000;
    lfo.connect(lfoAmt).connect(this.arpF.frequency);
    lfo.start();
    this.arpF.connect(this.master);
    this.arpF.connect(this.echo);
    this.arpF.connect(this.verb);
    // the pad's filter
    this.padF = ctx.createBiquadFilter();
    this.padF.type = "lowpass";
    this.padF.frequency.value = 650;
    this.padF.Q.value = 1;
    this.padF.connect(this.master);
    this.padF.connect(this.verb);
    // a second of white noise for the hats
    const nl = Math.floor(ctx.sampleRate * 0.2);
    this.noise = ctx.createBuffer(1, nl, ctx.sampleRate);
    const nd = this.noise.getChannelData(0);
    for (let i = 0; i < nl; i++) nd[i] = Math.random() * 2 - 1;
    return true;
  }
  env(g, t, peak, a, d) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  }
  arp(m, t, accent) {
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sawtooth";
    o.frequency.value = hz(m);
    this.env(g, t, accent ? 0.16 : 0.1, 0.004, 0.17);
    o.connect(g).connect(this.arpF);
    o.start(t);
    o.stop(t + 0.2);
  }
  bass(m, t) {
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.value = hz(m);
    this.env(g, t, 0.42, 0.01, STEP * 3.2);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + STEP * 3.4);
  }
  kick(t) {
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(130, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    this.env(g, t, 0.5, 0.003, 0.28);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + 0.3);
  }
  hat(t, peak) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 7500;
    const g = ctx.createGain();
    this.env(g, t, peak, 0.002, 0.05);
    src.connect(hp).connect(g).connect(this.master);
    g.connect(this.verb);
    src.start(t);
    src.stop(t + 0.07);
  }
  pad(tones, t) {
    const ctx = this.ctx;
    const len = STEP * 32;
    tones.forEach((m) => {
      [-9, 9].forEach((cents) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = "sawtooth";
        o.frequency.value = hz(m - 12);
        o.detune.value = cents;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.022, t + 1.2);
        g.gain.setValueAtTime(0.022, t + len - 0.8);
        g.gain.linearRampToValueAtTime(0.0001, t + len + 0.4);
        o.connect(g).connect(this.padF);
        o.start(t);
        o.stop(t + len + 0.5);
      });
    });
  }
  // plays one sixteenth
  play(i, t) {
    const chord = CHORDS[Math.floor(i / 32) % CHORDS.length];
    const s = i % 16;
    if (i % 32 === 0) this.pad(chord.tones, t);
    const k = ARP[s];
    this.arp(chord.tones[k % 4] + (k >= 4 ? 12 : 0), t, s % 4 === 0);
    if (s % 4 === 0) this.bass(chord.root + 12, t);
    if (s === 0 || s === 8) this.kick(t);
    if (s % 4 === 2) this.hat(t, 0.07);
    else if (s % 2 === 1) this.hat(t, 0.025);
  }
  // looks a little ahead and books every sixteenth that falls in it
  schedule() {
    const ahead = this.ctx.currentTime + 0.15;
    while (this.next < ahead) {
      this.play(this.step++, this.next);
      this.next += STEP;
    }
  }
  start() {
    if (this.playing) return;
    if (!this.ctx && !this.setup()) return;
    this.playing = true;
    this.ctx.resume();
    const g = this.master.gain;
    const now = this.ctx.currentTime;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(VOLUME, now + 7);
    this.step = 0;
    this.next = now + 0.06;
    this.schedule();
    this.timer = setInterval(() => this.schedule(), 40);
  }
  stop() {
    if (!this.playing) return;
    this.playing = false;
    clearInterval(this.timer);
    const g = this.master.gain;
    const now = this.ctx.currentTime;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(0, now + 0.8);
    const ctx = this.ctx;
    setTimeout(() => { if (!this.playing) ctx.suspend(); }, 1000);
  }
}
const ambient = new Ambient();

/* one switch shared by every button (the desktop one in the top bar, the
   phone one at the foot of the screen) */
const listeners = new Set();
let musicOn = false;
// the button shows it playing only once sound is actually coming out
const audible = () => musicOn && !!ambient.ctx && ambient.ctx.state === "running";
const emit = () => listeners.forEach((fn) => fn(audible()));
function setMusic(next, remember) {
  if (next) { ambient.start(); ambient.ctx?.resume(); } else ambient.stop();
  musicOn = next;
  if (ambient.ctx && !ambient.ctx.onstatechange) ambient.ctx.onstatechange = emit;
  emit();
  if (remember) { try { localStorage.setItem(MUSIC_KEY, next ? "on" : "off"); } catch { /* private mode */ } }
}
let armed = false;
function armMusic() {
  if (armed || typeof window === "undefined") return;
  armed = true;
  // hush while the tab is in the background
  document.addEventListener("visibilitychange", () => {
    if (!ambient.ctx) return;
    if (document.hidden) ambient.ctx.suspend();
    else if (ambient.playing) ambient.ctx.resume().then(() => { ambient.next = ambient.ctx.currentTime + 0.06; });
  });
  let wanted = true;
  try { wanted = localStorage.getItem(MUSIC_KEY) !== "off"; } catch { /* private mode */ }
  if (!wanted) return;
  // it starts on its own, slowly, 2.5s after the page opens. Most browsers
  // hold sound back until the visitor's first click or key, so if it was
  // held, that first press lets it out (the fade-in waits for it)
  setTimeout(() => { if (!musicOn) setMusic(true, false); }, 2500);
  const first = (e) => {
    if (e.target instanceof Element && e.target.closest(".bl-music")) return;
    window.removeEventListener("pointerdown", first, true);
    window.removeEventListener("keydown", first, true);
    if (!musicOn) setMusic(true, false);
    else if (ambient.ctx && ambient.ctx.state !== "running") ambient.ctx.resume().then(() => { ambient.next = ambient.ctx.currentTime + 0.06; });
  };
  window.addEventListener("pointerdown", first, true);
  window.addEventListener("keydown", first, true);
}

export function MusicToggle({ className = "" }) {
  const [on, setOn] = useState(audible);
  useEffect(() => {
    armMusic();
    listeners.add(setOn);
    return () => { listeners.delete(setOn); };
  }, []);
  const toggle = () => setMusic(!audible(), true);
  return (
    <>
      <style>{`
        .bl-music {
          position:fixed; left:14px; bottom:22px; z-index:60;
          display:grid; place-items:center; width:40px; height:40px; flex:none; padding:0; border:0; border-radius:50%;
          color:#14130f; cursor:pointer;
          background:linear-gradient(180deg, rgba(255,255,255,0.78), rgba(244,242,238,0.62));
          -webkit-backdrop-filter:blur(14px) saturate(1.3); backdrop-filter:blur(14px) saturate(1.3);
          box-shadow:inset 0 1px 0 rgba(255,255,255,0.95), 0 0 0 1px rgba(20,19,15,0.08), 0 8px 20px -10px rgba(0,0,0,0.5);
          transition:transform 160ms ease;
        }
        .bl-music:hover { transform:translateY(-1px); }
        .bl-music:focus-visible { outline:2px solid #141413; outline-offset:3px; }
        .bl-music-bars { display:flex; align-items:center; gap:2.5px; height:14px; }
        .bl-music-bars i {
          width:2px; height:3px; border-radius:2px; background:currentColor;
          transition:height 300ms ease;
        }
        .bl-music[data-on="true"] .bl-music-bars i { animation:bl-music-bar 1.4s ease-in-out infinite; }
        .bl-music[data-on="true"] .bl-music-bars i:nth-child(2) { animation-delay:-0.5s; animation-duration:1.1s; }
        .bl-music[data-on="true"] .bl-music-bars i:nth-child(3) { animation-delay:-0.2s; animation-duration:1.7s; }
        .bl-music[data-on="true"] .bl-music-bars i:nth-child(4) { animation-delay:-0.8s; animation-duration:1.25s; }
        @keyframes bl-music-bar { 0%, 100% { height:3px; } 50% { height:13px; } }
        @media (prefers-reduced-motion: reduce) {
          .bl-music[data-on="true"] .bl-music-bars i { animation:none; height:9px; }
        }
        /* desktop: a disc in the top bar, beside the two menus, as tall as they are */
        .bl-music.bl-music-top { position:relative; left:auto; bottom:auto; width:65px; height:65px; background:#f4f2ee;
          -webkit-backdrop-filter:none; backdrop-filter:none;
          box-shadow:0 16px 38px -20px rgba(0,0,0,0.5), inset 0 0 0 1px rgba(12,12,10,0.05); }
        .bl-music-top .bl-music-bars { gap:3px; height:16px; }
        .bl-music-top .bl-music-bars i { width:2.5px; }
        /* desktop: the disc sits just left of the contact capsule, level with it */
        .bl-music.bl-music-by-float { position:absolute; top:14px; right:366px; z-index:40; }
        .bl-music.bl-music-by-side { position:absolute; top:0; left:-75px; z-index:5; }
        @media (min-width: 1081px) { .bl-music.bl-music-narrow { display:none; } }
        /* phones and tablets: as tall as the two menus there */
        @media (max-width: 1080px) { .bl-music.bl-music-top { width:44px; height:44px; } .bl-music-top .bl-music-bars { height:13px; } }
      `}</style>
      <button
        type="button"
        className={`bl-music ${className}`.trim()}
        data-on={on ? "true" : "false"}
        onClick={toggle}
        aria-pressed={on}
        aria-label={on ? "Turn background music off" : "Turn background music on"}
        title={on ? "Music on" : "Music off"}
      >
        <span className="bl-music-bars" aria-hidden="true"><i /><i /><i /><i /></span>
      </button>
    </>
  );
}
