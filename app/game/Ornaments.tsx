import { memo } from "react";
import { asset } from "./content";
import { Corners } from "./Icons";
import { sigils } from "./sigils";
import type { Objective } from "./campaign";

// The scenery is a quiet continuation of the room on wide and tall displays.
// Keep it out of the physics canvas; no shader or per-frame blur is needed.
export const Surround = memo(function Surround({scene}:{scene:string}) {
  return <div aria-hidden="true" className="surround" data-scene={scene}>
    <div className="mural" style={{backgroundImage:`url("${asset("/scenes/"+scene+".webp")}")`}}/>
    <div className="vignette"/>
    <Corners/>
  </div>;
});

export function Filigree() {
  return <svg aria-hidden="true" className="filigree" viewBox="0 0 160 22" fill="currentColor">
    <path d="M1 11 77 10 89 7 96 11 89 15 77 12ZM96 11 114 9 123 11 114 13ZM148 11 155 7 159 11 155 15Z"/>
    <path d="m110 11 20-2q-7-9-13-2 6-1 8 4M122 11q11-12 20-9-10 1-9 8l14 1M122 11q11 12 20 9-10-1-9-8l14-1" stroke="currentColor" strokeWidth=".9" fill="none"/>
    <path d="M132 11q7-10 16-6-5 0-8 4l8 2-8 2q3 4 8 4-9 4-16-6"/>
  </svg>;
}

export function Rosette() {
  return <svg viewBox="-65 -65 130 130" fill="none" aria-hidden="true" className="rosette">
    <circle r="51" stroke="#f6cc81" strokeWidth="1.6"/>
    <circle r="55" stroke="currentColor" strokeWidth=".9"/>
    <circle r="53" stroke="#f6e0ab" strokeWidth="1.5" strokeDasharray="1.05 4.15"/>
    {[0,90,180,270].map(angle=><g key={angle} transform={"rotate("+angle+")"}>
      <path d="M-25-48Q-14-59-5-55L0-63 5-55Q14-59 25-48Q11-54 0-49Q-11-54-25-48Z" fill="#482f30" stroke="#efc886"/>
      <path d="M0-61L4-55 0-49-4-55Z" fill="currentColor" stroke="#2c1923"/>
      <path d="M0-60L0-54-3-55Z" fill="#fff8d5"/>
    </g>)}
  </svg>;
}

export function Commission({goal, ratio}:{goal:Objective;ratio:number}) {
  return <div className="commission" aria-hidden="true"><Rosette/>
    <svg viewBox="-40 -40 80 80" fill="none">
      <circle stroke="#ddbd7944" strokeWidth="1.2" r="36"/>
      <circle r="33" pathLength="100" stroke="currentColor" strokeWidth="3" strokeDasharray={ratio+" 100"} transform="rotate(-90)"/>
      <path transform="translate(-22.5 -22.5) scale(1.5)" d={sigils[goal]} stroke="#ffeaba" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round"/>
    </svg>
  </div>;
}
