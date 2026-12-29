import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import type { GameBridge } from "./bridge";
import { Icon } from "./Icons";

function MoveStick({ bridge }: { bridge: GameBridge }) {
  const active = useRef<number | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  function update(event: ReactPointerEvent<HTMLDivElement>) {
    if (active.current !== event.pointerId) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const radius = Math.max(1, rect.width * .36);
    let x = event.clientX - rect.left - rect.width / 2;
    let y = event.clientY - rect.top - rect.height / 2;
    const divisor = Math.max(1, Math.hypot(x,y) / radius);
    x /= divisor;
    y /= divisor;
    setKnob({ x, y });
    bridge.setStick(x / radius, y / radius);
  }

  function release(event: ReactPointerEvent<HTMLDivElement>) {
    if (active.current !== event.pointerId) return;
    active.current = null;
    setKnob({ x: 0, y: 0 });
    bridge.setStick(0, 0);
  }

  return <div role="group" aria-label="移动摇杆" className="stick" data-testid="move-stick"
    onPointerDown={event => {
      if (active.current !== null) return;
      active.current = event.pointerId;
      event.currentTarget.setPointerCapture(event.pointerId);
      update(event);
    }}
    onPointerMove={update} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}>
    <svg viewBox="0 0 124 124" fill="none" stroke="currentColor" aria-hidden="true">
      <circle cx="62" cy="62" r="59"/><circle cx="62" cy="62" r="54" strokeDasharray="1 5" strokeWidth="3"/>
      {[0,90,180,270].map(angle => <path key={angle} fill="currentColor" d="M62 13L68 22 62 20 56 22Z" transform={`rotate(${angle} 62 62)`}/>)}
    </svg>
    <span data-testid="move-stick-knob" style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }} />
  </div>;
}

const directions = [
  ["up","上",0,-1], ["right","右",1,0], ["down","下",0,1], ["left","左",-1,0],
] as const;

function ShootPad({ bridge }: { bridge: GameBridge }) {
  const active = useRef<number | null>(null);
  const [held, setHeld] = useState(-1);

  function aim(i: number) {
    const [, , shootX, shootY] = directions[i];
    setHeld(i);
    bridge.setAim(shootX, shootY);
  }
  function drag(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerId !== active.current) return;
    const r = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - (r.left + r.width / 2);
    const y = event.clientY - (r.top + r.height / 2);
    if (Math.hypot(x, y) < r.width * .11) return;
    aim((Math.round(Math.atan2(x, -y) / (Math.PI / 2)) + 4) % 4);
  }
  function release(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerId !== active.current) return;
    active.current = null;
    setHeld(-1);
    bridge.setAim(0, 0);
  }
  return <div className="shoot-pad" role="group" aria-label="射击方向"
    onPointerMove={drag} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}>
    {directions.map(([dir, label], i) => <button key={dir}
      className={`shoot-${dir}${held === i ? " held" : ""}`}
      type="button" tabIndex={-1} data-testid={`shoot-${dir}`} aria-label={`向${label}射击`}
      onPointerDown={event => {
        if (active.current !== null) return;
        active.current = event.pointerId;
        event.currentTarget.setPointerCapture(event.pointerId);
        aim(i);
      }}><Icon name="arrow" /></button>)}
  </div>;
}

export function TouchControls({ bridge }: { bridge: GameBridge }) {
  return <div className="mobile-controls" data-testid="mobile-controls" onContextMenu={e => e.preventDefault()}>
    <MoveStick bridge={bridge} /><ShootPad bridge={bridge} />
  </div>;
}
