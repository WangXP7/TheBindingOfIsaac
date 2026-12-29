import { gem, mirror, orbit, repeat } from "../vector";
import { g, p, l, oval, star, ink, plate, gilt, halo, type Colors, type HeroId } from "./palette";

/** The painted figures use a 360×440 canvas. Faces, armour and weapons use
 * their own local coordinate spaces so that gemstones stay faceted at 2×. */
export const rust = "#512237";
export const goldEdge = "#fff2c1";
export const voidBlue = "#0c1329";
export const satin = "url(#satin)", steel = "url(#mail)", metal = "url(#brass)";
export const locks = "url(#locks)", skin = "url(#faceTone)";

function shade(key: string, colors: string[], x2: number, y2: number, reverse = false) {
  return `<linearGradient id="${key}" x1="${reverse?1:0}" y1="0" x2="${x2}" y2="${y2}">${
    colors.map((stop, i) => `<stop offset="${i/(colors.length-1)}" stop-color="${stop}"/>`).join("")
  }</linearGradient>`;
}

export function varnish(c: Colors, id: HeroId) {
  const [high, mid, shadeTone, low] = c.skin;
  return `<defs>${
    shade("faceTone", [shadeTone, mid, high, high, mid, mid, shadeTone, low], .94, .36) +
    shade("brass", [c.metal[4], c.metal[0], c.metal[1], c.metal[2], c.metal[3], c.metal[4]], .78, .53) +
    shade("mail", [c.steel[0], c.steel[1], c.steel[2], c.steel[3], c.steel[4], c.steel[2]], .65, .72) +
    shade("satin", [c.cloth[0], c.cloth[1], c.cloth[2], c.cloth[3], c.cloth[4], c.cloth[2]], .75, .48) +
    shade("locks", [c.hair[2], c.hair[1], c.hair[0], c.hair[1], c.hair[2], c.hair[3]], .27, .83) +
    shade("lips", [c.skin[3], id==="storm" ? "#993e46" : "#df585c", c.skin[1]], 0, 1)
  }
    <radialGradient id="blush"><stop stop-color="#fa5b65" stop-opacity=".38"/><stop offset="1" stop-color="#fa5b65" stop-opacity="0"/></radialGradient>
    <radialGradient id="sun"><stop stop-color="white"/><stop offset=".1" stop-color="${c.light}"/><stop offset=".48" stop-color="${c.glow}" stop-opacity=".65"/><stop offset="1" stop-color="${c.glow}" stop-opacity="0"/></radialGradient>
    <radialGradient id="rad"><stop stop-color="${c.cloth[2]}" stop-opacity=".32"/><stop offset=".65" stop-color="${c.glow}" stop-opacity=".12"/><stop offset="1" stop-color="${c.glow}" stop-opacity="0"/></radialGradient>
  </defs>`;
}

export const fade = (alpha: number, content: string) => `<g opacity="${alpha}">${content}</g>`;
export const jewel = (x: number, y: number, size: number, c: Colors) =>
  g(`translate(${x} ${y}) scale(${size})`,
    p("M0-17L12 0 0 17-12 0Z",metal, ink, 1.4) +
    p("M0-13L9 0 0 13-9 0Z",c.cloth[4], rust, .75) +
    gem(0,0,1,c.glow) + star(-3,-4,.45) +
    oval(0,0,20,24,halo,.24));

export const medallion = (x: number, y: number, size: number, c: Colors) =>
  g(`translate(${x} ${y}) scale(${size})`, oval(0,0,22,22,metal) +
    oval(0,0,19,19,c.cloth[4]) + oval(0,0,14,14,c.cloth[2]) +
    orbit(8,p("M0-21L3-14 0-10-3-14Z",gilt,rust,.72)) +
    star(0,0,1.6,c.light) + oval(0,0,5,5,ink) +
    oval(0,0,3.5,3.5,"#fff") + oval(0,0,28,28,halo,.38));

export function haloDisc(c: Colors) {
  return g("translate(180 177)", oval(0,0,180,180,"url(#rad)") +
    fade(.43,
      `<g stroke="${c.metal[1]}" fill="none">
        <circle r="139"/><circle r="145" stroke-width="2"/><circle r="151" stroke-dasharray="1.5 7"/>
      </g>` +
      orbit(12, p("M0-137L-5-145 0-158 5-145Z",ink,c.metal[0],1.25) +
        p("M0-139L-2-145 0-153 2-145Z",c.light) +
        l("M8-145Q20-133 46-133Q66-123 66-129",c.metal[1]))) +
    fade(.66, orbit(6, star(0,-151,1.14,c.light))));
}

export const flecks = (c: Colors) =>
  repeat(29, i => {
    const x = 13 + (i*47 % 72) + (i % 2 ? 254 : 0);
    const y = 38 + (i*79 % 371);
    const r = 1 + (i*7 % 9)/6;
    return i%4 ? oval(x,y,r,r*.9,c.metal[1],.84)
      : oval(x,y,r*8,r*8,halo,.69) + star(x,y,.55 + r*.21,c.light);
  });

export function neck(c: Colors) {
  return p("M-35 4L29 7 30 70Q41 83 63 89L8 143-70 94Q-47 86-36 69Z",c.skin[2],rust,2) +
    p("M-29 48L-10 60 29 26 30 50 3 77-2 102-31 75Z",c.skin[3]) +
    p("M-26 65L-14 72-5 94-15 89Z",c.skin[1]) +
    p("M-37 63Q4 83 31 58L34 77Q-6 99-42 78Z",plate,ink,2) +
    l("M-38 66Q-3 85 31 62M-40 75Q-7 94 33 74",c.metal[1],1.4) +
    jewel(-7,79,.81,c);
}

export function ear(c: Colors, elven: boolean, side: number) {
  const shape = elven ? "M47 7Q61 5 96-14Q87 9 63 26Q50 37 47 20Z" : "M48-1Q62-12 66-2Q67 9 58 19Q46 28 46 16Z";
  return g(`scale(${side} 1)`,p(shape, skin,rust,2.2) +
    p(elven ? "M50 14Q65 10 88-7L65 18 65 13 56 22 56 17 51 20Z" : "M52 7Q57-3 62 0L57 9 58 13 53 18Z",c.skin[2]) +
    p(elven ? "M57 15Q62 11 78 1L59 18Z" : "M51 15L55 5 58 5Z",c.skin[3]) +
    (elven ? l("M70 1Q77 1 79 8M73-2Q80-2 81 5",gilt,2.3) : ""));
}

function eye(c: Colors, id: HeroId, side: number) {
  const king=id==="storm";
  const brow = {
    ember:"M7-13Q25-29 44-20Q26-25 11-12Z",
    frost:"M6-12Q24-26 42-19L30-20 9-10Z",
    bloom:"M6-17Q23-28 42-18Q25-24 10-14Z",
    storm:"M5-10Q21-16 36-24L41-20 45-21Q35-12 9-6Z",
  }[id];
  const sclera = king ? "M8 0Q18-7 38-7Q31 6 14 4Z" :
    "M7 1Q15-13 38-7Q34 7 18 7Q10 6 7 1Z";
  return g(`scale(${side} 1)`,
    p("M5-2Q16-16 42-9L37 0Q24-5 6 4Z",c.skin[2]) +
    p(sclera,"#fff5ef",c.skin[3],1.2) +
    g(`translate(${side===1 ? 20 : 23} ${king ? -1.5 : -1}) scale(1 ${king ? .68 : 1})`,
      oval(0,0,8.6,8,ink) + oval(0,.2,7.6,7,"url(#iris)") +
      p("M-6 2Q0 11 6 2L3 3 2 2 0 5-3 2Z",c.light) +
      oval(0,-1,3.7,5,ink) +
      oval(1.5*side,-3.8,2.45,2.15,"#fff") + oval(-4*side,.5,1.1,1.24,"#fff") +
      star(3*side,2,.35,c.light)) +
    p(king ? "M6 1Q14-9 44-10L38-5Q19-6 6 1" :
      "M6 3Q11-14 33-11Q39-10 44-14L40-9 45-10Q41-5 37-5L34 1Q32-3 35-6Q16-12 6 3Z",ink) +
    (king ? l("M18 6L33 3 37 0",c.skin[3],1) :
      p("M16 8Q29 8 36-1L34 4 36 5 31 5Q22 10 16 8M30-10L33-15 33-10 39-16 37-9Z",ink)) +
    p(brow,c.hair[4]) +
    l("M10-6Q19-15 34-14",c.skin[3],1.1));
}

export function visage(id: HeroId, c: Colors) {
  const king=id==="storm", elf=id==="bloom" || id==="frost";
  const shape=king ? "M-54-5Q-55-69-7-72Q51-78 56-16L49 29 31 49 10 60-15 59-43 39-52 10Z"
    : "M-52-4Q-54-63-6-70Q45-73 52-16L47 16Q45 35 14 49Q1 57-7 54Q-36 40-46 22Z";
  const tattoos = {
    bloom: mirror(p("M30 14L45 5Q42 19 30 19L38 14 34 14ZM27 18Q25 23 21 20Z",c.cloth[3]) +
      oval(34,21,2.1,2.1,c.metal[0])) + gem(0,-22,.65,c.light),
    frost: mirror(p("M31 11L43 8 34 16 35 13Z",c.steel[2]) + star(35,17,.58,c.light)) +
      l("M-6-16L0-11 7-17",c.steel[3],1.1),
    storm: p("M19-35L17-15 24-19 26-6 29-8 31-23 24-22Z",c.skin[3]) +
      p("M26 5L29 3 28 16 23 13 26 32 18 8 24 11Z",c.skin[3]) +
      p("M24 8L25 13 20 11 25 20 23 14 27 15 28 5Z",c.light),
    ember: mirror(oval(22,16,1.4,1.5,c.skin[3],.5) + oval(18,14,1,1,c.skin[3],.46) +
      oval(30,14,.9,1.1,c.skin[3],.5)) + star(33,15,.76,c.metal[1]) + star(33,15,.43),
  }[id];
  return ear(c,elf,-1) + ear(c,elf,1) + p(shape,skin,rust,2.6) +
    p("M-51-3Q-57-64 2-68Q53-65 50-13L45 7 42-14 25-30 30-21 3-33-4-21-3-30-29-19-24-25-41-16-44 8Z",c.skin[2]) +
    fade(.54,p("M-51 5L-39 23-22 36-5 49Q6 55 33 35Q16 49-1 54L-10 51-28 39-46 21Z",c.skin[2])) +
    (king ? mirror(p("M43 4L46 16 34 25 25 30 34 15Z",c.skin[2])) +
      p("M-45 18L-28 33-17 28-5 30 6 29 18 31 37 26 44 15 43 33 29 47 9 58-15 57-41 38Z",c.hair[4]) +
      p("M-33 33L-20 36-22 40-6 53 6 47 3 52 17 48 33 34 21 36 11 33Q-2 28-12 36Z",c.hair[3]) +
      p("M-15 32Q-6 25 0 31L5 29 15 33 7 40-9 40Z",c.skin[2]) :
      mirror(oval(28,14,21,13,"url(#blush)"))) +
    eye(c,id,-1) + eye(c,id,1) +
    (king ? p("M-3-4L-5 12-11 20-5 23 2 20 8 21 1 13-1-6Z",c.skin[2]) +
      p("M-10 20L-4 21 2 19 8 21 0 23-6 23Z",c.skin[3]) + l("M-3 3L-5 15",c.skin[0],2) :
      p("M1-4L-1 13-6 18 0 20 6 17 2 15Z",c.skin[2]) + l("M-4 19L0 20 3 18",c.skin[3],1) +
      oval(-2,15,1.6,1.2,c.skin[0])) +
    p("M-11 32L-3 29 0 30 3 29 11 31 6 36Q0 39-6 36Z","url(#lips)") +
    l(id==="bloom" ? "M-13 29Q-1 37 13 29" : king ? "M-14 34L-4 32 2 33 14 32" : "M-13 32Q0 34 13 31",rust,king?2:1.5) +
    l("M-3 35L2 35",c.skin[0],1.2) +
    tattoos;
}

/** Ornate hinged glove holding a shaft, centred on the knuckles. */
export function grip(x: number, y: number, twist: number, c: Colors) {
  return g(`translate(${x} ${y}) rotate(${twist})`,
    p("M-19 20L-28 4-21-11-8-18 7-17 18-23 28-10 23 0 19 16 2 23Z",steel,ink,3) +
    repeat(4, i => g(`translate(${2-i*1.15} ${-15+i*9}) scale(${1-i*.085} 1)`,
      p("M-14-4L13-6 21-3 17 2 3 5-14 5-18 1Z",steel,ink,1.7) +
      p("M-14-3L14-5 19-2 4 0-15 0Z",i===0?gilt:c.steel[1]) +
      l("M2-4L0 4M12-4L11 1",ink,1.1))) +
    p("M-24 9Q-31-1-25-9L-13-24Q-6-25 1-19L1-13-10-10-9-2-13 9Z",steel,ink,2) +
    p("M-22-9L-13-21-3-19-5-15-13-14-16-7Z",gilt) +
    l("M-23 5L-15 2-12-3",c.steel[0],1.3));
}
