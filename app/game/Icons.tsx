import { useId, type ReactNode } from "react";

const paths = {
  volume: "M3 9H7L13 4V20L7 15H3ZM16 9Q19 12 16 15M18.5 5.5Q25 12 18.5 18.5",
  muted: "M3 9H7L13 4V20L7 15H3ZM17 9L22 15M22 9L17 15",
  fullscreen: "M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15",
  restore: "M9 3V9H3M15 3V9H21M15 21V15H21M9 21V15H3",
  pause: "M6 4H9V20H6ZM15 4H18V20H15Z",
  play: "M7 4L19 12L7 20Z",
  back: "M20 12H4M11 5L4 12L11 19",
  close: "M5 5L19 19M5 19L19 5",
  book: "M12 6C9 3 5 4 2 3V18C6 18 9 18 12 21C15 18 19 18 22 18V3C19 4 15 3 12 6V21M5 8L9 9M5 12L9 13M15 9L19 8M15 13L19 12",
  gear: "M10 2H14L15 5 17 6 20 5 22 9 20 11V13L22 15 20 19 17 18 15 19 14 22H10L9 19 7 18 4 19 2 15 4 13V11L2 9 4 5 7 6 9 5ZM15.6 12a3.6 3.6 0 1 1-7.2 0 3.6 3.6 0 1 1 7.2 0",
  guide: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M16.5 7.5L14 14 7.5 16.5 10 10ZM10 10L14 14",
  arrow: "M5 13L12 5 19 13M12 5V21",
  damage: "M8 13L16 4 21 3 20 8 11 16M5 10L14 19M3 21L9 15M3 18L6 21",
  fireRate: "M12 2C10 7 4 10 4 14a8 8 0 0 0 16 0C20 10 14 7 12 2ZM8 15Q8 18 12 18",
  moveSpeed: "M3 21L17 7M6 17Q1 7 22 2L19 11 14 12 17 14 11 18 6 17M10 14L9 10",
  range: "M12 1V7M12 17V23M1 12H7M17 12H23M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M13 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0",
  boss: "M3 6L8 11 12 3 16 11 21 6 19 18H5ZM6 21H18",
  treasure: "M2 9L7 3H17L22 9 12 21ZM2 9H22M9 9L12 21 15 9 12 3Z",
  time: "M6 3H18M6 21H18M8 4V8L16 16V20M16 4V8L8 16V20",
  flag: "M5 22V3Q9 1 13 4T21 4V14Q17 16 13 14T5 14",
  restart: "M3 10V4M3 10H9M3 10A9 9 0 1 1 4 17",
  map: "M2 5L9 2 16 5 22 2V19L16 22 9 19 2 22ZM9 2V19M16 5V22",
  home: "M2 11L12 2 22 11M5 9V21H19V9M10 21V14H14V21",
  mask: "M6 18L3 14V7L8 3H16L21 7V14L18 18H16V21H8V18ZM7 10L10 12H7ZM17 10L14 12H17Z",
};

export type Glyph = keyof typeof paths;
export const glyphNames = Object.keys(paths) as Glyph[];

export function Icon({ name }: { name: Glyph }) {
  return <svg viewBox="0 0 24 24" className="icon" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round">
    <path d={paths[name]} />
  </svg>;
}

export function Primary({ children, onClick, disabled, testId }: {
  children: ReactNode; onClick: () => void; disabled?: boolean; testId?: string;
}) {
  const edge = useId();
  const inlay = useId();
  return <button className="primary" onClick={onClick} disabled={disabled} data-testid={testId} type="button">
    <svg viewBox="0 0 364 80" aria-hidden="true" preserveAspectRatio="none">
      <defs>
        <linearGradient id={edge} x2="0" y2="1"><stop stopColor="#fff1b9"/><stop offset=".46" stopColor="#cc8035"/><stop offset=".7" stopColor="#6f3417"/><stop offset="1" stopColor="#f2b558"/></linearGradient>
        <linearGradient id={inlay} x2="0" y2="1"><stop stopColor="#fff2b8"/><stop offset=".4" stopColor="#ffd788"/><stop offset="1" stopColor="#d38b38"/></linearGradient>
      </defs>
      <path d="M0 40L19 24 29 8H153L182 2 211 8H335L345 24 364 40 345 56 335 72H207L182 78 157 72H29L19 56Z" fill="#3e2015" stroke={`url(#${edge})`} strokeWidth="2"/>
      <path d="M9 40L32 12H332L355 40 332 68H32Z" fill={`url(#${inlay})`} stroke="#ffdd8b" strokeWidth="2"/>
      <path d="M19 40L35 16H329L345 40 329 64H35Z" stroke="#a86a30" fill="none"/>
      <path d="M60 40L43 36 37 26 28 40 37 54 43 44ZM304 40L321 36 327 26 336 40 327 54 321 44Z" fill="#7a421c"/>
      <path d="M37 34L41 40 37 46 33 40ZM327 34L323 40 327 46 331 40Z" fill="#fff9d8"/>
      <path d="M52 14H312M49 66H315" stroke="#fff2bc" strokeWidth="1.5"/>
    </svg>
    <span>{children}</span>
  </button>;
}

export function Rule() {
  return <svg className="rule" viewBox="0 0 260 22" aria-hidden="true">
    <path fill="currentColor" d="M0 11L92 10 107 7 116 11 107 15 92 12ZM260 11L168 10 153 7 144 11 153 15 168 12Z"/>
    <path stroke="currentColor" fill="none" d="M117 11L130 2 143 11 130 20Z"/>
    <path fill="currentColor" d="M125 11L130 6 135 11 130 16Z"/>
  </svg>;
}

export function Corners() {
  return <div aria-hidden="true" className="corners">
    {[0,1,2,3].map(i => <svg key={i} viewBox="0 0 120 120" fill="none" stroke="currentColor">
      <path d="M2 119V2H119M11 87V39L38 11H87M2 52Q61 2 2 2Q2 61 52 2M2 24L11 15 15 11 24 2"/>
      <path fill="currentColor" stroke="none" d="M9 9L14 6 28 28 6 14ZM0 58L4 69 2 105ZM58 0L69 4 105 2ZM16 35L22 29 40 26 29 22 35 16 26 26Z"/>
    </svg>)}
  </div>;
}

export function Heart({ amount }: { amount: number }) {
  return <svg aria-hidden="true" viewBox="0 0 40 36" className="heart">
    <path fill="#1d1527" stroke="#deb06c" strokeWidth="1.6" d="M20 34L2 16 2 8 9 2H15L20 6 25 2H31L38 8V16Z"/>
    {[0,1].map(i => amount > i && <g key={i} transform={i ? "translate(40) scale(-1 1)" : ""}>
      <path fill="#c71d3e" d="M20 31L4 15V9L10 4H15L20 8Z"/>
      <path fill="#ff4a50" d="M20 9L11 5 5 13 20 23Z"/>
      <path fill="#ff9b80" d="M5 11L11 5 16 6 11 12Z"/>
      <path fill="#881633" d="M5 16L20 23V31Z"/>
      <path fill="#ffedc6" d="M8 10L11 6H14L11 9Z"/>
    </g>)}
  </svg>;
}
