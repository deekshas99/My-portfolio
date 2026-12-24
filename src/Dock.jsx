import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Briefcase, Flower2 } from "lucide-react";
import { DOCK_CSS } from "./dockStyles.js";

/* Desktop: the menu down the left of every page, a stack of blocks under the
   toggle between About me and My work. About me: my achievements rolling past on a
   film strip with my name under it (my range settles there on the page's last
   screen), my tools, skills and wins, and the way to career and skills.
   My work: the kinds
   of work, my writing, my studio. The contact pill closes both. */

/* the About page tells the menu which of its screens is up, and the menu
   asks it to move to one */
export const AT = "bl-about-at", GO = "bl-about-go";
export const tell = (name, detail) => window.dispatchEvent(new CustomEvent(name, { detail }));

export const ABOUT_LAST = 5;

export function useAboutAt(on) {
  const [at, setAt] = useState(0);
  useEffect(() => {
    if (!on) { setAt(0); return undefined; }
    const hear = (e) => setAt(e.detail);
    window.addEventListener(AT, hear);
    return () => window.removeEventListener(AT, hear);
  }, [on]);
  return at;
}

/* a picture that melts into the box at its edges, with its name at the foot */
function Picture({ src, spot, label, note, Icon, ...rest }) {
  const Tag = rest.href ? "a" : "button";
  return (
    <Tag className="dk-tile dk-pic" {...(rest.href ? {} : { type: "button" })} {...rest}>
      <span className="dk-pic-art"><img src={src} alt="" style={{ objectPosition: spot }} /></span>
      <span className="dk-pic-foot">
        <span className="dk-ico"><Icon size={15} strokeWidth={1.7} aria-hidden="true" /></span>
        <span><b>{label}</b><small>{note}</small></span>
        <ArrowUpRight className="dk-go" size={17} strokeWidth={1.6} aria-hidden="true" />
      </span>
    </Tag>
  );
}

/* the achievements film strip: numbered frames, each as wide as its photo,
   rolling slowly on a loop (repeated, so the seam never shows). It rests
   under the pointer, and opens the achievements on the page */
function Reel({ frames, label, note, ...rest }) {
  return (
    <button type="button" className="dk-reel" {...rest}>
      <span className="bl-reel">
        <span className="bl-reel-track">
          {[0, 1, 2, 3].map((copy) => frames.map((c, i) => (
            <span className="bl-reel-frame" key={copy + c.title}>
              <span className="bl-reel-num">{i + 1}{i === frames.length - 1 && <span className="bl-reel-of">/{frames.length}</span>}</span>
              <span className="bl-reel-img"><img src={c.img} alt="" /></span>
              <span className="bl-reel-cap"><b>{c.role}</b> {c.title}</span>
            </span>
          )))}
        </span>
      </span>
      <span className="dk-name"><b>{label}</b><small>{note}</small></span>
    </button>
  );
}

export default function Dock({ view, fold, onView, heart, columns, cat, onCat, Glyph, range, reel, best, pieces, studio, talk }) {
  const box = useRef(null);
  const about = view === "about";
  const at = useAboutAt(about);
  // the wheel over the menu still turns the page beside it
  useEffect(() => {
    const el = box.current;
    const onWheel = (e) => {
      if (e.ctrlKey) return;
      const sc = document.querySelector(".bl-main .bl-scroll");
      if (!sc) return;
      if (sc.classList.contains("bl-scroll-story")) sc.dispatchEvent(new WheelEvent("wheel", { deltaY: e.deltaY, cancelable: true }));
      else sc.scrollBy(0, e.deltaY);
    };
    el.addEventListener("wheel", onWheel, { passive: true });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);
  const joined = at >= ABOUT_LAST;
  const kind = (c, i) => (
    <button type="button" className="dk-row" key={c.key} style={{ "--i": i }} aria-current={c.key === cat ? "true" : undefined} onClick={() => onCat(c.key)}>
      <span className="dk-ico"><Glyph name={c.glyph} size={16} /></span>{c.short}
      <span className="dk-count">{(c.items || c.articles).length}</span>
    </button>
  );
  return (
    <div className="dk" ref={box} data-view={about ? "about" : "work"} data-joined={joined} data-fold={fold ? "true" : undefined}>
      <style>{DOCK_CSS}</style>
      <nav className="dk-switch" aria-label="Pages">
        <i className="dk-plate" aria-hidden="true" />
        <button type="button" aria-current={about ? "page" : undefined} onClick={() => onView("about")}>
          <span className="bl-topnav-blob bl-topnav-heartdisc" aria-hidden="true"><span className="bl-topnav-heart">{heart}</span></span>
          About me
        </button>
        <button type="button" aria-current={about ? undefined : "page"} onClick={() => onView("work")}>
          <span className="bl-topnav-blob bl-topnav-photo" aria-hidden="true"><img src="/mywork-portrait.webp" alt="" /></span>
          My work
        </button>
      </nav>
      {!fold && about && <>
        <div className="dk-slot">
          <Reel frames={reel} label="Deeksha Satapathy" note="Design engineer, India" aria-label="Things I am proud of" inert={joined} onClick={() => tell(GO, 4)} />
          <section className="dk-tile dk-range" aria-label="My range" inert={!joined}><h2>My range</h2>{joined && range}</section>
        </div>
        <section className="dk-best" aria-label="My best tools, skills and wins">
          <div><h2>Tools</h2><ul>{best.tools.map((name) => <li key={name}>{name}</li>)}</ul></div>
          <div><h2>Skills</h2><ul>{best.skills.map((name) => <li key={name}>{name}</li>)}</ul></div>
          <footer>{best.wins.map(([a, b, c]) => <p key={b}>{a} <b>{b}</b> {c}</p>)}</footer>
        </section>
        <button type="button" className="dk-career" aria-current={joined ? "true" : undefined} onClick={() => tell(GO, ABOUT_LAST)}>
          <span className="dk-ico"><Briefcase size={16} strokeWidth={1.7} aria-hidden="true" /></span>Career and skills
          <ArrowUpRight className="dk-go" size={17} strokeWidth={1.6} aria-hidden="true" />
        </button>
      </>}
      {!fold && !about && <>
        <nav className="dk-list" aria-label="Kinds of work">{columns.filter((c) => c.items).map(kind)}</nav>
        <section className="dk-tile dk-writing" aria-label="Articles">
          {columns.filter((c) => c.articles).map((c) => kind(c, 3))}
          {pieces.map((p) => (
            <a className="dk-piece" key={p.title} href={p.href} onClick={p.onClick}>
              <img src={p.image} alt="" loading="lazy" />
              <span><b>{p.title}</b><small>{p.date}</small></span>
            </a>
          ))}
        </section>
        <div className="dk-slot"><Picture {...studio} Icon={Flower2} /></div>
      </>}
      {!fold && <div className="dk-talk">{talk}</div>}
    </div>
  );
}

/* the backdrop: black falling through warm grey to off-white, with a low
   yellow light where they meet. On My work it scrolls with the page. */
export function Sky({ place }) {
  const inner = useRef(null);
  const at = useAboutAt(place === "about");
  useEffect(() => {
    const el = inner.current, sc = place === "work" && document.querySelector(".bl-main .bl-scroll");
    if (!sc) { el.style.transform = ""; return undefined; }
    let raf = 0;
    const move = () => { raf = 0; el.style.transform = `translate3d(0, ${-Math.min(sc.scrollTop, sc.clientHeight)}px, 0)`; };
    const on = () => { if (!raf) raf = requestAnimationFrame(move); };
    sc.addEventListener("scroll", on, { passive: true }); move();
    return () => { sc.removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, [place]);
  return (
    <div className="dk-sky" data-place={place === "about" && at >= ABOUT_LAST ? "last" : place} aria-hidden="true">
      <div className="dk-lift"><div className="dk-fall" ref={inner} /></div>
    </div>
  );
}
