import { FLOORS } from "../content";
import { gem, glow, gold, icon, linear, mirror, orbit, repeat, spark } from "./vector";

export function carpet(level: number) {
  const hue = FLOORS[level-1].light;
  const cloth = ["#791c38", "#233b80", "#851323"][level-1];
  return icon(178, 206, `<defs>
    ${linear("nap", ["#100b22",cloth,cloth,"#3f152d"],true)}
    ${gold}
  </defs>
  <path fill="#070b16" opacity=".48" d="M-82-100H82V59L51 94L36 79 0 103-36 79-51 94-82 59Z"/>
  <path fill="url(#nap)" stroke="#200e1c" stroke-width="3" d="M-77-103H77V53L51 83 36 65 0 97-36 65-51 83-77 53Z"/>
  <path d="M-70-103V50L-51 72-36 56 0 88 36 56 51 72 70 50V-103M-57-103V40L-51 48-37 34 0 65 37 34 51 48 57 40V-103" fill="none" stroke="url(#gilt)" stroke-width="2.5"/>
  ${mirror(`<path fill="#bd864d" d="M23 10Q64-39 49-63L38-39 30-42 20-32 31-28ZM2 53Q54 25 48-19L29 9 32 13ZM65 7L69-6 65-20 60-6Z"/>
       <path d="M64-99V43" stroke="#ce9755" stroke-width="4" stroke-dasharray="2 11"/>
       <path fill="#271125" opacity=".56" d="M59 53L18-103 39-103ZM0-62L13-103 23-103Z"/>`)}
  <path fill="none" stroke="#f8be65" stroke-width="3" d="M0-70Q18-29 18-17Q0 25-18-17Q-18-29 0-70Z"/>
  <path fill="${hue}" d="M0-50L8-20 0-3-8-20Z"/>
  <path fill="#eba56b" d="M0 11L7 22 0 42-7 22Z"/>`);
}

export function dais(kind: "start" | "treasure" | "boss") {
  const hue = kind === "boss" ? "#ff8e63" : kind === "treasure" ? "#ffda86" : "#8bf4e6";
  const inner = kind === "treasure" ? `
    <g fill="none" stroke="#f5c264" stroke-width="2">
      ${orbit(8, '<path d="M-74-72Q-72-112-24-105L0-154 24-105Q72-112 74-72L34-89 0-110-34-89Z"/>')}
      ${orbit(16, '<path d="M-14-102L0-140 14-102 0-93Z"/>')}
    </g>
    <g fill="#ffcf73">${orbit(12,'<path d="M-7-118L0-141 7-118 0-108Z"/>')}</g>` :
    kind === "boss" ? `
    <g fill="#721729" stroke="#da7050" stroke-width="2.4">
      ${orbit(12,'<path d="M0-74L-26-111 0-164 26-111Z"/><path fill="#2d1933" d="M0-95L-10-113 0-145 10-113Z"/>')}
    </g>
    <g fill="#fe8543">
      ${orbit(12, '<path d="M0-157 4-125 0-110-4-125ZM31-121L39-134 36-114Z"/>')}
    </g>
    <path fill="#fe9954" d="M-47-20L-29 0-19-18 0-54 19-18 29 0 47-20 39 28H-39ZM-40 36H40V44H-40Z"/>` :
    `<g stroke="#aaf9ee" stroke-width="1.5" fill="none">${orbit(8, '<path d="M-21-150Q0-197 21-150M-14-150L0-168 14-150"/>')}</g>`;
  return icon(400, 400, `<defs>${glow("aura",hue)}</defs>
    <circle r="196" fill="url(#aura)" opacity=".21"/>
    <circle r="171" stroke="${hue}" stroke-width="2.3" fill="none"/>
    <circle r="179" stroke="${hue}" stroke-width="4" stroke-dasharray="1 9" fill="none"/>
    <circle r="155" stroke="${hue}" stroke-width="1.5" fill="none"/>
    ${inner}
    <g fill="${hue}">${orbit(8, `<g transform="translate(0 -175) scale(1.75)">${spark}</g>`)}</g>`);
}
export function offering() {
  return icon(136, 92, `<defs>
    ${glow("pool","#ff902e")}${gold}
    ${linear("wax", ["#ffdf99","#a5723b","#613736"])}
  </defs>
  <ellipse cy="23" rx="53" ry="16" fill="#060d1e" opacity=".55"/>
  <path fill="#745234" stroke="#0c1121" stroke-width="3" d="M-44 14L0 1 44 14 36 25 0 34-36 25Z"/>
  <path fill="url(#gilt)" d="M-44 13L0 0 44 13 0 23Z"/>
  <path fill="#301a28" d="M-37 13L0 4 37 13 0 20Z"/>
  ${repeat(5, i => {
    const x = (i - 2) * 14, y = [-3, -11, -22, -13, -8][i];
    return `<g transform="translate(${x} ${y})">
      <rect x="-5" width="10" height="${14-y}" fill="url(#wax)" rx="2"/>
      <path d="M-5 0H5L3 3 1 11-1 4-5 6Z" fill="#ffe1a8"/>
      <circle cy="-4" r="34" fill="url(#pool)" opacity=".7"/>
      <path fill="#ffffc1" d="M-3-2Q-6-5 1-14Q8-2-3-2"/>
    </g>`;
  })}
  ${gem(0,25,.68,"#ff981d")}`);
}

export function charm(level: number) {
  const hue = FLOORS[level - 1].light;
  return icon(95, 99, `<defs>${glow("wisp",hue)}${gold}</defs>
    <path fill="#020c15" opacity=".67" d="M-46-45H-36L42 23 29 28-15 3Z"/>
    <path d="M-48-49Q-16-15 31 15" fill="none" stroke="#080d1b" stroke-width="6" stroke-dasharray="8 2"/>
    <path d="M-47-50Q-16-16 31 14" fill="none" stroke="#a97b49" stroke-width="2" stroke-dasharray="5 5"/>
    <circle cx="25" cy="19" r="22" fill="url(#wisp)" opacity=".37"/>
    ${gem(24,16,1.02,hue)}`);
}
