import { useId } from "react";

/* the back arrow as a bent chrome tube: stacked strokes, dark at the
   rim, brighter towards the crown, with a thin hot highlight along the
   top, so each arm reads as rounded metal that bulges out of the button */
const ARROW_D = "M18.5 12H5.5M11.5 18l-6-6 6-6";
export default function SilverArrow() {
  const id = useId().replace(/[^a-z0-9]/gi, "");
  const tube = (stroke, width, dy = 0, opacity = 1) => (
    <path d={ARROW_D} stroke={stroke} strokeWidth={width} strokeOpacity={opacity} transform={dy ? `translate(0 ${dy})` : undefined} />
  );
  return (
    <svg className="silver-arrow" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" style={{ filter: "drop-shadow(0 0 1.5px rgba(255, 255, 255, 0.35))" }}>
      <defs>
        <linearGradient id={`mm-chrome-${id}`} gradientUnits="userSpaceOnUse" x1="5" y1="5" x2="19" y2="19">
          <stop offset="0%" stopColor="#fafbfb" />
          <stop offset="32%" stopColor="#7c8288" />
          <stop offset="52%" stopColor="#e4e7e9" />
          <stop offset="74%" stopColor="#5f656a" />
          <stop offset="100%" stopColor="#cfd3d6" />
        </linearGradient>
      </defs>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {tube("#1a120c", 4.6, 1.1, 0.45)}
        {tube("#2b2f33", 4.2)}
        {tube("#6b7176", 3.6, -0.1)}
        {tube(`url(#mm-chrome-${id})`, 2.8, -0.2)}
        {tube("#ffffff", 0.8, -0.8, 0.9)}
        {tube("#ffffff", 0.3, -0.95)}
      </g>
    </svg>
  );
}
