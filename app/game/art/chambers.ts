import { FLOORS } from "../content";
import { enamel, gem, glow, gold, icon, linear, mirror, orbit, outline, repeat, type Illustration } from "./vector";

const palettes = [
  {
    floor: ["#456272","#294756","#203b4f","#294558","#1d3547"],
    deep: "#0a192a", inset: "#0f2836", wall: "#263d52", high: "#67899a",
    rim: "#3b8994", metal: "#ad814a", shadow: "#041425", lamp: "#ffb54e",
  },
  {
    floor: ["#635681","#493c67","#372f52","#42385f","#2e284a"],
    deep: "#19122b", inset: "#2d1e44", wall: "#433258", high: "#8d77a8",
    rim: "#9f6bba", metal: "#aba0db", shadow: "#100a26", lamp: "#81ddff",
  },
  {
    floor: ["#856258","#603e3c","#452e32","#593634","#40282d"],
    deep: "#21111b", inset: "#3b1820", wall: "#57333b", high: "#af7862",
    rim: "#b95835", metal: "#d48943", shadow: "#190b1c", lamp: "#ff9044",
  },
] as const;

export const sconces = [[171, 54], [789, 54], [46, 188], [914, 188], [46, 452], [914, 452], [171, 596], [789, 596]];

function paving(level: number) {
  // Independent visual stream: changing a scuff must never alter a dungeon seed.
  let state = 1053 + level;
  function rnd(limit: number) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return Math.floor(state / 4294967296 * limit);
  }
  const c = palettes[level - 1];
  return repeat(10, row => repeat(16, col => {
    const x = col * 60;
    const y = row * 64;
    const cut = 2 + rnd(9);
    const scratch = rnd(3) === 0
      ? `<path d="M${rnd(46)} 2l${rnd(21) - 10} 16 13 6-9 13 2 11-5-10 8-13-12-6Z" fill="${c.deep}" opacity=".55"/>` : "";
    const tint = c.floor[1 + rnd(4)];
    return `<g transform="translate(${x} ${y})">
      <path d="M2 ${cut}L${cut} 2H53L59 7V56L54 62H7L2 58Z" fill="${tint}"/>
      <path d="M2 ${cut}L${cut} 2H53L57 6 23 4H${cut+1}L4 ${cut+1}V45L2 32Z" fill="${c.high}" opacity=".51"/>
      <path d="M4 56L22 60 52 57 58 35V56L53 62H9Z" fill="${c.deep}" opacity=".53"/>
      <path d="M6 ${cut + 5}L${cut+3} 8H48L21 12 8 29Z" fill="${c.high}" opacity=".11"/>
      ${scratch}
      ${repeat(3, () => `<path fill="${rnd(2) ? c.deep : c.high}" opacity=".27" d="M${5+rnd(42)} ${8+rnd(42)}l${2+rnd(7)} -2 -2 ${2+rnd(3)}Z"/>`)}
    </g>`;
  }));
}

function mosaic(level: number) {
  const c = palettes[level - 1];
  const light = FLOORS[level - 1].light;
  return `<g transform="translate(480 320)" fill="none">
   <path d="M-399-233H399V233H-399Z" stroke="${c.deep}" stroke-width="7"/>
   <path d="M-399-233H399V233H-399Z" stroke="${c.metal}" stroke-width="2" opacity=".65"/>
   <path d="M-392-226H392V226H-392Z" stroke="${c.rim}" stroke-width="2" opacity=".56"/>
   ${mirror(`<g stroke="${c.rim}" stroke-width="3" opacity=".63">
     <path d="M134 0H370M154-10H290L317-32H389M154 10H290L317 32H389M110-101L238-194H343L376-222M110 101L238 194H343L376 222"/>
     <path d="M254-25 278 0 254 25 229 0Z" fill="${c.inset}"/>
     <circle cx="254" r="9" fill="${c.rim}"/>
   </g>`)}
   <circle r="147" fill="${c.inset}" opacity=".76" stroke="${c.deep}" stroke-width="6"/>
   <g stroke="${c.rim}" stroke-width="2" opacity=".57">
     <circle r="143"/><circle r="132" stroke-width="5" stroke-dasharray="2 10"/>
     <circle r="120"/><circle r="112" stroke="${c.high}"/>
     ${orbit(8, '<path d="M0-112Q-78-61-30-30Q-66-63 0-112Q66-63 30-30Q78-61 0-112Z"/>')}
     ${orbit(4, '<path d="M-45-36 0-139 45-36 0-88Z"/><path d="M-23-142 0-171 23-142 0-115Z"/>')}
     <circle r="65" stroke-width="7" stroke-dasharray="2 10"/>
     <circle r="57"/><circle r="51"/>
   </g>
   <g stroke="${c.metal}" stroke-width="2" opacity=".72">
     <circle r="150"/><circle r="124"/>
     ${orbit(8, `<path d="M-12-137 0-153 12-137 0-121Z" fill="${c.inset}"/><path d="M-4-137 0-143 4-137 0-131Z" fill="${light}" stroke="none"/>`)}
   </g>
   <path d="M0-41C-4-30-27-11-27 5A27 27 0 0 0 27 5C27-11 4-30 0-41Z" stroke="${c.rim}" stroke-width="3"/>
   <path d="M0-26 12 6 0 24-12 6Z" fill="${c.rim}" opacity=".7"/>
   <circle r="193" stroke="${c.high}" opacity=".2" stroke-dasharray="2 12" stroke-width="4"/>
  </g>`;
}

function masonry(level: number) {
  const c = palettes[level - 1];
  const light = FLOORS[level - 1].light;
  const wall = (length: number) => {
    const count = length === 960 ? 16 : 10;
    return `<path fill="${c.shadow}" d="M0 0H${length}V60H0Z"/>
      <path fill="url(#cast)" d="M0 45H${length}V119H0Z"/>
      ${repeat(count, i => `<g transform="translate(${length / count * i} 0)">
      <path fill="url(#basalt)" d="M2 0H58V49L52 55H7L2 49Z"/>
      <path fill="${c.deep}" d="M7 6H53V42L49 49H11L7 42Z"/>
      <path fill="${c.wall}" d="M9 9H51V41L48 46H12L9 41Z"/>
      <path fill="${c.high}" opacity=".55" d="M6 7H54V10H10V41L6 33Z"/>
      <path fill="${c.inset}" d="M17 17H42V38H17Z"/><path fill="${c.wall}" d="M18 32L31 17 40 28V37H18Z"/>
      </g>`)}
      <path d="M0 0H${length}V15H0Z" fill="url(#ledge)"/>
      <path d="M0 49H${length}V58H0Z" fill="url(#ledge)"/>
      <path d="M0 51H${length}" stroke="${c.metal}" opacity=".61" stroke-width="2"/>
      ${repeat(length === 960 ? 2 : 1, i => `<use xlink:href="#window" transform="translate(${length === 960 ? 275 + i*410 : 320} 2)"/>`)}
      ${repeat(4, i => `<use xlink:href="#pier" transform="translate(${[72,length/2-110,length/2+110,length-72][i]} 5)"/>`)}`;
  };
  return `<defs>
    <g id="window">
      <path d="M-68-2H68V51L60 55H-60L-68 51Z" fill="${c.deep}" stroke="${c.high}" stroke-width="2"/>
      ${repeat(5,i => `<g transform="translate(${(i-2)*24} 0)">
        <path d="M-11 50V14L0 1 11 14V50Z" fill="${c.inset}" stroke="${c.metal}" stroke-width="1.8"/>
        <path d="M-7 47V17L0 7 7 17V47Z" fill="url(#glass)"/>
        <path d="M0 8V46M-8 33H8M-7 19L0 25 7 19" stroke="${c.inset}" stroke-width="2"/>
        <path d="M-8 59H8L16 137H-19Z" fill="url(#beam)" opacity=".43"/>
      </g>`)}
      <path d="M-68 54H68" stroke="${c.high}" stroke-width="4"/>
      <ellipse cy="35" rx="96" ry="54" fill="url(#spill)" opacity=".27"/>
    </g>
    <g id="pier">
     <path d="M-19 5H19V55L13 67H-13L-19 55Z" fill="url(#basalt)" stroke="${c.shadow}" stroke-width="4"/>
     <path d="M-11 1H11V48L0 60-11 48Z" fill="${c.deep}"/>
     <path d="M-9 4H9V48L0 55-9 48Z" fill="url(#ledge)"/>
     <path d="M-22 0H22V17L15 21H-15L-22 17Z" fill="url(#ledge)" stroke="${c.shadow}" stroke-width="3"/>
     ${gem(0,35,.84,light)}
    </g>
   </defs>
   <g>${wall(960)}</g>
   <g transform="translate(960 640) rotate(180)">${wall(960)}</g>
   <g transform="translate(0 640) rotate(-90)">${wall(640)}</g>
   <g transform="translate(960 0) rotate(90)">${wall(640)}</g>`;
}

function accents(level: number) {
  const c = palettes[level - 1];
  const light = FLOORS[level - 1].light;
  const decoration = [
    `<path fill="#0e4341" d="M11 5Q56 9 68-48Q82-26 49-3L92-11Q82 12 34 19Z"/>
     <path fill="#287065" d="M17 12Q45-1 46-49Q63-37 28 5Q71-3 87-42Q82 0 17 12Z"/>
     <path fill="#7bbfa7" opacity=".57" d="M65-15l10-20-2 18-22 14zm-20-8 4-19-1 17-6 11Z"/>`,
    `<path fill="url(#glass)" stroke="${c.deep}" stroke-width="3" d="M28 7L57-39 72-46 68-24 33 10 72-11 87-8 74 3Z"/>
     <path fill="#eeeaff" d="M31 8L58-36 68-41 62-33Z"/>`,
    `<path fill="#190e1a" d="M0-32L72-11 44-7 113 8 41 6 88 22 32 13Z"/>
     <path fill="#ff642c" d="M0-29L58-11 38-8 94 5 30-4 51-11ZM22 7L81 20 48 10Z"/>`,
  ][level - 1];
  return `<defs>
    <g id="corner">
     <ellipse rx="120" ry="93" fill="url(#umbra)"/>
     ${orbit(5, decoration)}
     <path d="M-39-32H29L43-17V27L25 43H-25L-43 27V-17Z" fill="url(#basalt)" stroke="${c.shadow}" stroke-width="6"/>
     <path d="M-43 7L-27 21H27L43 7V18L25 34H-25L-43 18Z" fill="${c.deep}"/>
     <path d="M-42-23L-29-39H28L42-23V1L25 18H-25L-42 1Z" fill="url(#ledge)" stroke="${c.shadow}" stroke-width="4"/>
     <path d="M-31-19L-19-31H18L31-19V-4L19 8H-19L-31-4Z" fill="${c.inset}" stroke="${c.metal}" stroke-width="2"/>
     <g transform="translate(0 -11)" stroke="${c.rim}" stroke-width="3" fill="none">${orbit(4, '<path d="M-10-2 0-17 10-2Z"/>')}</g>
     ${gem(0,-11,1.14,light)}
    </g>
    <g id="brazier">
      <ellipse rx="92" ry="94" fill="url(#torch)" opacity=".41"/>
      <path d="M-14 2H14L9 13 0 24-10 13Z" ${outline} fill="url(#gilt)"/>
      <path d="M-19-1H19L15 7H-15Z" ${outline} fill="url(#enamel)"/>
      <path fill="#ffebba" d="M-10 0L0 3 10 0Z"/>
    </g>
  </defs>
  ${[[56,54], [904,54], [56,586], [904,586]].map(([x,y]) => `<use xlink:href="#corner" x="${x}" y="${y}"/>`).join("")}
  ${sconces.map(([x,y]) => `<use xlink:href="#brazier" x="${x}" y="${y}"/>`).join("")}`;
}

export function chamber(level: number): Illustration {
  const c = palettes[level - 1];
  const light = FLOORS[level - 1].light;
  return { width: 960, height: 640, body: `<defs>
   ${linear("basalt", [c.high, c.wall, c.inset, c.wall, c.deep], true)}
   ${linear("ledge", [c.high, c.wall, c.wall, c.deep])}
   ${linear("glass", [c.inset, c.rim, light])}
   ${glow("spill", light)}${glow("torch", c.lamp)}${glow("umbra", c.shadow)}${gold}${enamel}
   <linearGradient id="cast" x2="0" y2="1"><stop stop-color="${c.shadow}" stop-opacity=".95"/><stop offset="1" stop-color="${c.shadow}" stop-opacity="0"/></linearGradient>
   <linearGradient id="beam" x2="0" y2="1"><stop stop-color="${light}" stop-opacity=".75"/><stop offset="1" stop-color="${light}" stop-opacity="0"/></linearGradient>
   <radialGradient id="wash"><stop stop-color="${c.high}" stop-opacity=".16"/><stop offset=".52" stop-color="${c.floor[1]}" stop-opacity=".25"/><stop offset="1" stop-color="${c.shadow}" stop-opacity=".86"/></radialGradient>
  </defs>
  <path fill="${c.deep}" d="M0 0H960V640H0Z"/>
  ${paving(level)}${mosaic(level)}
  <path fill="url(#wash)" d="M0 0H960V640H0Z"/>
  ${masonry(level)}${accents(level)}
  <path d="M4 4H956V636H4Z" fill="none" stroke="${c.deep}" stroke-width="7"/>
  <path d="M7 7H953V633H7Z" fill="none" stroke="${c.metal}" stroke-width="1.5" opacity=".76"/>` };
}

export function rock(level: number) {
  const c = palettes[level - 1];
  return icon(82, 85, `<defs>${linear("rock", [c.high,c.wall,c.inset])}${gold}</defs>
    <ellipse cy="22" rx="40" ry="19" fill="#030714" opacity=".6"/>
    <path d="M-32-13L-24-24 15-27 33-12 35 17 22 29-16 31-34 18Z" fill="url(#rock)" ${outline}/>
    <path d="M-32-5L-16 9 22 6 33-6 31 5 22 13-18 16-33 3Z" fill="${c.deep}"/>
    <path d="M-34-16L-19-32 17-33 34-17 23-3-16 0Z" fill="${c.wall}" ${outline}/>
    <path d="M-32-16L-18-30 16-31 26-23 5-26-14-26Z" fill="${c.high}"/>
    <path d="M-24-16L-12-24 11-25 24-16 14-7-14-6Z" fill="${c.deep}"/>
    <path d="M-19-15L0-24 19-16 0-7Z" fill="${c.rim}"/>
    ${gem(0,-15,.72,c.metal)}
    <path d="M14 6l-7 13 6 5-6 5 3-6-6-4z" fill="${c.shadow}"/>
  `);
}
