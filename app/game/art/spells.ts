import { gem, glow, gold, icon, linear, mirror, orbit, repeat, spark, type Illustration } from "./vector";

/** Shared territory colours for the ability bar, codex and the spell itself. */
export const spellColors = {
  meteor: "#ff8036", frost: "#65eaff", chain: "#b895ff", vine: "#6bf88b",
  blade: "#ffe38b", nova: "#fff2a0", void: "#bf67ff", phoenix: "#ff6155",
  aegis: "#83ffe3", prism: "#7fd5ff", ghost: "#8aabff", comet: "#7dfffe",
  rift: "#ff6fd8", hourglass: "#f5d58b",
} as const;
export type SpellId = keyof typeof spellColors;

const shadows: Record<SpellId, string> = {
  meteor: "#a40d34", frost: "#2157b4", chain: "#6024df", vine: "#0a7156",
  blade: "#b65020", nova: "#ed793d", void: "#570898", phoenix: "#be143c",
  aegis: "#17537d", prism: "#733dbb", ghost: "#562ac1", comet: "#2058b0",
  rift: "#79155c", hourglass: "#7c5124",
};

const pearl = "#fffde4";
const ink = "#0a0d29";
const svgPath = (d: string, fill: string, stroke = "none", width = 1) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round"/>`;
const gleam = (x: number, y: number, scale: number, fill = pearl) =>
  `<g transform="translate(${x} ${y}) scale(${scale})" fill="${fill}">${spark}</g>`;
const glyph = (x: number, y: number, scale: number, angle: number, body: string) =>
  `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${body}</g>`;

function inks(id: SpellId) {
  const c = spellColors[id];
  return `<defs>${gold}${glow("aura", c)}
    ${linear("field", [shadows[id], ink, "#0c1326", shadows[id]])}
    ${linear("fire", ["#fff89a", "#ff8d1d", "#fa3033", "#be173a"])}
    ${linear("spectrum", ["#ff9a7b", "#fff09b", "#87ffba", "#59e6ff", "#9580ff", "#ff92f8"])}
    ${linear("tint", ["#ffffff", c, shadows[id]])}
    ${linear("metal", ["#fff6d2", "#ffbd56", "#91411d", "#612a29", "#fdc15c"])}
    </defs>`;
}

const snowShard = `
  ${svgPath("M0 -41 7 -25 3 -3 0 1 -4 -5 -7 -25Z", "url(#tint)", "#eaffff", 1.6)}
  ${svgPath("M0-39 6-25 1-7Z", "#43baff")}
  ${svgPath("M0-40 -5-24 -2-17Z", "#fff")}
  ${svgPath("M-11 -24 -8 -13 0 -7 8 -13 11 -24 0 -13Z", "#cdfbff")}`;

const sword = `
  ${svgPath("M0-42 7-25 4 13 0 17 -5 13 -7-25Z", "url(#tint)", "#27173b", 2)}
  ${svgPath("M0-38 5-23 3 10 0 12Z", "#c78049")}
  ${svgPath("M-5-24 0-38 -2 10 -4 7Z", "#fffdeb")}
  ${svgPath("M-3 14H3V34H-3Z", "#673d51", "#ffbb4c", 1.8)}
  ${svgPath("M-17 6 -7 11 0 9 7 11 17 6 13 17 7 15 0 21 -7 15 -13 17Z", "url(#gilt)", "#4f2235", 1.5)}
  ${gem(0,14,.66,"#ff9356")}${gem(0,35,.43)}`;

/** The bird flies towards -Y. Its flight feathers form a corona in the crest. */
const phoenix = `
  ${mirror(`
    ${svgPath("M2 1C20-1 28-19 39-31L34-13L41-18Q39-7 31-2L38-4Q34 4 24 6L31 8Q24 13 16 11L21 17 6 11Z", "url(#fire)", "#ffd76d", 1)}
    ${svgPath("M6 2Q20 2 36-25Q26 1 6 2M12 5Q25 1 37-11Q28 4 12 5M10 8Q17 9 32 1Q24 11 10 8", "#fff2ad")}
    ${svgPath("M2 5C5 15 25 14 21 29Q20 22 7 22L11 29 3 23Z", "url(#fire)")}
  `)}
  ${svgPath("M-3 10Q-13 3-7-9L-12-16-5-14-7-22-1-18Q5-21 11-16L16-11Q5-13 6-6C11 14-1 21 7 37Q-6 32-3 18L-7 25Q-11 19-3 10", "url(#fire)", "#ffb248", 1.5)}
  ${svgPath("M-3 0Q-8-9-2-13Q3-18 10-14C-4-13 6-4 3 5Q-2 10 1 23L-4 12-1 6Z", "#fff8c9")}
  ${svgPath("M1-15 8-16 5-13Z", "#7a1833")}
  ${gem(0,4,.46,"#ffe94a")}`;

const shield = `
  ${svgPath("M0-33Q15-21 31-20L27 5Q21 24 0 37Q-21 24-27 5L-31-20Q-15-21 0-33Z", "url(#metal)", ink, 2)}
  ${svgPath("M0-26Q12-17 24-16L20 6Q15 18 0 28Q-15 18-20 6L-24-16Q-12-17 0-26Z", "url(#field)", pearl, 1.5)}
  ${svgPath("M0-24Q9-17 22-15L20-3L-9 17L-16 7L-18 0Z", "#3bd8c0")}
  ${mirror(svgPath("M4 1 22 -10 16 -1 21 -3 15 5 8 9 11 14 2 11Z", "url(#gilt)"))}
  ${svgPath("M0-23 10 1 0 23 -10 1Z", "url(#gilt)", "#53243a", 1.8)}
  ${gem(0,0,1,"#65ffde")}${gleam(0,-9,.72)}
  ${mirror(gleam(29,-19,.75))}`;

const apparition = `
  ${svgPath("M0-31Q-27-19-25 6Q-21 20-29 25Q-19 26-14 22Q-7 29-3 34L0 27 8 34Q20 24 17 15L25 21Q31-14 0-31Z", "url(#tint)", ink, 2)}
  ${svgPath("M0-19Q-17-7-16 4Q-15 13 0 19Q18 10 15 0Q10-12 0-19", "#151336", "#e6f0ff", 1.8)}
  ${mirror(svgPath("M4 7 2 3 13-2 10 5Z", "#9affff"))}
  ${mirror(svgPath("M4 20Q20 16 20 5Q22 18 11 25L13 19Z", "#d8d1ff"))}
  ${gem(0,-19,.65,"#d898ff")}`;

const meteor = `
  ${svgPath("M-28-6Q-14-21 32-32L14-20 31-22 9-11 23-12Q4 13 1 20Q-9 33-27 24Q-35 10-28-6Z", "url(#fire)", ink, 2)}
  ${svgPath("M-26-2Q-10-16 17-24L-5-10 7-13 -6 -2 13-7 0 10 -9 15Z", "#ffcf39")}
  ${svgPath("M-31 14Q-28 1-15-5L-8 -3 2 3 -2 20 -12 29 -24 26Z", "#731c33", "#ffee79", 2.4)}
  ${svgPath("M-27 12-17 4 -11 12 -14 19 -26 20M-12 1 -2 4 -5 10 -10 8Z", "#391631")}
  ${svgPath("M-29 12 -18 11 -17 1 -13 9 -5 15 -12 14 -16 26 -17 15Z", "#ff7a30")}
  ${gleam(-16,12,.7)}
  ${glyph(15,20,.7,44,svgPath("M0 22Q-13 21 0-31Q13 20 0 22","url(#fire)","#ffcd7e",1.5)+gleam(0,12,.82))}
  ${gleam(-15,-22,.85)}${gleam(26,1,.55)}`;

const twig = `
  ${svgPath("M0 37C30 12 -28 -17 3 -40Q-5 -25 7 -10L15 -16 10 -3Q26 12 0 37Z", "url(#tint)", ink, 1.3)}
  ${mirror(svgPath("M3 10Q26 10 33 -18Q13 -18 3 10", "url(#tint)", "#1c5f49", 1.5) +
    svgPath("M4 10Q24 2 31 -15L17 0Z", "#1b9b58"))}
  ${svgPath("M4 17Q19 5 30 16L21 15 25 21 12 18Z", "#a4ff98")}
  ${glyph(0,-16,.91,0,orbit(5,svgPath("M0 5Q-17-2 0-19Q15-4 0 5", "url(#gilt)", "#4c352c", 1)))}
  ${gem(0,-16,1,"#80ffbb")}${gleam(-19,14,.8)}${gleam(21,-24,.64)}`;

const vortex = `
  ${orbit(3,svgPath("M-25 -4C-24-23-12-38 23-33Q-11-29 -5-6Z", "url(#tint)") +
    svgPath("M-27-4Q-27-27 -7-37Q-22-25-21-7Z", "#ffabe7"))}
  <circle r="20" fill="${ink}" stroke="#ffc2ff" stroke-width="2"/>
  ${svgPath("M-16-5Q-3-16 16-5Q3 14-16-5", "#ca79ff")}
  ${svgPath("M0-12Q9-3 0 4Q-9-3 0-12Z", ink)}
  ${gleam(5,-6,.38)}${gleam(0,11,.62,"#ecbfff")}`;

const burst = `
  ${orbit(8,svgPath("M0-37 -6-17 0-5 6-17Z","url(#fire)", "#fff1bd", 1))}
  ${orbit(4,svgPath("M0-43 -3-18 -7-7 -16-1 0 7 16-1 7-7 3-18Z", "#fff9ae"))}
  ${gleam(0,0,3.5,"#fff")}
  ${orbit(4,gleam(19,-29,.56))}`;

const moon = `
  ${svgPath("M-5-30C-28 3 9 26 34 2C25 40-27 39-30 5Q-31-19 -5-30Z", "url(#tint)", "#f1fff4", 1.8)}
  ${svgPath("M-14-16Q-21 20 22 13C8 24 -30 24 -14-16", pearl)}
  ${svgPath("M7-19 -1 12 20-13 30-35Z", "url(#tint)")}
  ${gleam(12,-14,1.92)}${gleam(8,-12,.81,"#fff")}${gleam(-32,-14,.64)}`;

const rift = `
  ${svgPath("M-42 17Q-21-6-10-7L-4-34 5-6 28-18 18 4 43 17 12 13 4 39 -4 13Z", "url(#tint)", ink, 2)}
  ${svgPath("M-29 13L-7 6-1-19 4 5 27 0 10 12 5 29 0 12Z", "#ffb1e5")}
  ${gleam(-18,8,.8)}${gleam(21,-5,.55)}`;

const hourglass = `
  ${svgPath("M-24-40H24V-31Q13-19 7-9Q13 1 24 13V40H-24V13Q-13 1-7-9-13-19-24-31Z", "url(#metal)", ink, 2)}
  ${svgPath("M-15-28H15Q8-18 0-11-8-18-15-28ZM-15 28H15Q8 18 0 11-8 18-15 28Z", "url(#tint)", "#fff4bf", 1.2)}
  ${svgPath("M-8-4H8L0 8Z", "#fff0a1")}${gleam(0,-17,.58)}`;

const art: Record<SpellId, string> = {
  meteor,
  frost: orbit(6,snowShard) + svgPath("M0-14 12-7 12 7 0 14 -12 7 -12-7Z","#178edf", "#fff", 2) + gem(0,0,.88),
  chain: `
    ${svgPath("M-28 20Q-38-28 8-30Q-23-23-28 20M22-20Q43 25-14 33Q27 15 22-20Z","#b673ff")}
    ${svgPath("M13-38-19 4 -3 3 -14 38 23-8 6-7Z", "url(#tint)", "#fff4fc", 2)}
    ${svgPath("M9-29-10-1 2-3 -5 21 16-6 2-3Z", "#ffffff")}
    ${svgPath("M-37-6 -22-9 -20-16 -4-14 -20-12 -22-6ZM14 6 33 9 32 0 40 1 35-3 36 11Z","#ffd2ff")}
    ${gleam(-22,-8,.78)}${gleam(29,9,.85)}`,
  vine: twig,
  blade: glyph(0,0,.79,43,sword) + glyph(0,0,.79,-43,sword) +
    svgPath("M-34 3Q-28-18-3-27Q-40 3-11 14Q-39 18-34 3M34-2Q35 19 7 28Q42-1 9-14Q33-13 34-2","url(#gilt)") + gleam(0,0,1.1),
  nova: burst,
  void: vortex,
  phoenix,
  aegis: shield,
  prism: `
    ${svgPath("M-43 -1H-11V4H-43Z", pearl)}
    ${svgPath("M7-2L36-24 43 12 7 5Z", "url(#spectrum)")}
    ${svgPath("M0-32 25 18 -25 18Z","url(#tint)","#defaff",2)}
    ${svgPath("M0-30 0 4 -23 17Z", "#39b2ec")}
    ${svgPath("M0-30 1 5 23 16Z", "#a28bf6")}
    ${svgPath("M-15 0 11-6 15 8Z", "#fff")}
    ${gleam(-10,1,.73)}${gleam(0,-30,.97)}${gleam(15,26,.64)}`,
  ghost: glyph(-16,-9,.75,-18,apparition)+glyph(15,-9,.75,18,apparition)+glyph(0,10,.88,0,apparition),
  comet: moon,
  rift,
  hourglass,
};

/** The emblems use no text or font: labels remain accessible in the actual UI. */
export function spellIcon(id: SpellId): Illustration {
  const color = spellColors[id];
  return icon(112,112, `${inks(id)}
    <circle r="51" fill="#0a1023" stroke="#060715" stroke-width="4"/>
    <circle r="48.3" fill="url(#field)" stroke="url(#metal)" stroke-width="3"/>
    <circle r="46" fill="url(#aura)" opacity=".65"/>
    <circle r="43" fill="none" stroke="${color}" stroke-width=".85" opacity=".53"/>
    ${orbit(8, `<path d="M-17-42Q0-49 17-42" fill="none" stroke="${pearl}" stroke-width="1" opacity=".51"/>`)}
    ${orbit(4, svgPath("M-15-46 -6-49 0-55 6-49 15-46 5-45 0-42 -5-45Z","url(#gilt)", "#341c27",1)
      + gem(0,-48,.48,color) + gleam(34,-34,.53,color))}
    ${glyph(0,1,.96,0,art[id])}`);
}

/** Shared achromatic etchings: tint at draw time to limit atlas memory. */
const rose = icon(224,224,`
  <g fill="none" stroke="#fff" stroke-width="1.36">
    <circle r="97"/><circle r="88" opacity=".7"/><circle r="77" stroke-dasharray="15 5"/>
    <circle r="94" stroke-dasharray="1 4" stroke-width="3" opacity=".6"/>
    ${orbit(8,`
      <path d="M-37-72Q-4-71 0-109Q4-71 37-72L0-60Z" stroke-width="1.3"/>
      <path d="M-19-82 0-60 19-82 0-44Z" opacity=".65"/>
      <path d="M0-102 5-89 0-80-5-89Z" fill="#fff"/>
      <path d="M0-88-6-48 0-14 6-48Z" opacity=".5"/>
      <path d="M11-83l4-4 4 5-3 4-3-5M-11-83l-5-4-5 6 4 5 3-4"/>
      ${gleam(32,-79,.68,"#ffffff")}`)}
  </g>`);

const shock = icon(220,220,`
  <defs><radialGradient id="r">
    <stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset=".87" stop-color="#fff" stop-opacity=".25"/>
    <stop offset=".915" stop-color="#fff" stop-opacity=".8"/><stop offset=".97" stop-color="#fff" stop-opacity="0"/>
  </radialGradient></defs>
  <circle r="110" fill="url(#r)"/>
  ${orbit(4,svgPath("M0-102 Q43-104 74-65Q45-96 4-98Z M12-94Q38-91 53-73Q37-84 12-94Z", "#fff"))}`);

const pulse = icon(116,116,`
  <defs>${glow("light","#fff")}</defs>
  <circle r="58" fill="url(#light)"/>
  ${orbit(4,svgPath("M0-58 -2-11 -8-8 2-10Z","#fff"))}
  ${glyph(0,0,2.7,45,gleam(0,0,1,"#ffffff"))}`);

const arc = "M0 0L36 4 44-5 76-2 85-11 102 1 123-2 119 5 151 3 163 8 176-3 203 1 231-10 246 2 284-4 320 0";
const flash = icon(320,70,`<g transform="translate(-160)" fill="none" stroke-linejoin="round">
  ${[26,12,5.8,2.8].map((w,i)=>`<path d="${arc}" stroke="${["#6a39eb","#9257ff","#dfabff","#ffffff"][i]}" stroke-width="${w}" opacity="${[.26,.66,.95,1][i]}"/>`).join("")}
  <path d="M80 -6L94-20 111-15 132-32M151 3L171 24 176 20 205 31M244 2L257 15 269 10 286 19M44-5L35-13 6-15" stroke="#b985ff" stroke-width="2"/>
  ${gleam(86,-10,1)}${gleam(151,3,1.4)}${gleam(229,-9,1.2)}
  </g>`);

const spiral = icon(244,244,`<defs>${glow("tide","#ad57ff")}</defs>
  <circle r="122" fill="url(#tide)"/>
  ${orbit(3, `
    ${svgPath("M-4 4C-50-8-38-121 44-113C-8-100-27-32-4 4", "#bc73ff")}
    ${svgPath("M-22 4C-53-34-28-103 36-110C-22-97-43-36-22 4", "#f7d2ff")}
    ${svgPath("M-57-29Q-53-118 54-109Q-35-115-57-29", "#8d48fc")}
    ${gleam(-37,-66,.76,"#f1bdff")}${gleam(14,-113,.49)}${gleam(-72,-31,.55)}`)}
  <circle r="22" fill="#130721" stroke="#ffd7ff" stroke-width="3"/>`);

const impact = icon(180,180,`
  ${inks("meteor")}
  <circle r="88" fill="url(#aura)"/>
  ${orbit(5,svgPath("M-23-32 -16-51 -17-47 -22-69 -13-64 -11-82 -6-61 4-55 11-68 9-41 0-13Z", "url(#fire)") +
    svgPath("M-14-40 -8-60 -8-43 4-37 5-51 8-26 0-10Z", "#ffe979") +
    svgPath("M-30-34 -33-46 -24-41 -23-35Z", "#ffb64b"))}
  <circle r="31" fill="#ff9d38"/><circle r="20" fill="#fff9af"/>${gleam(0,0,6)}`);

const runeTrail = icon(280,72,`<defs>${linear("ribbon",["#d1fdff","#65eaff","#539bfd","#fff"])}</defs>
  <g transform="translate(-140)">
    ${svgPath("M0 -5Q105-16 202-5L183-13 249-7 280 0 232 12 165 15 197 5 0 7 55 2Z","url(#ribbon)")}
    ${svgPath("M40 1L235-4 269 0 244 4 147 2Z", "#fff")}
    ${svgPath("M50 14L217 19 199 24Z M31-16L141-25 167-20Z M235-18 251-10 210-14Z", "#98f6ff")}
    ${repeat(3,i=>`<path transform="translate(${82+i*30})" d="M0-31L33 0 0 31 22 0Z" fill="#fff" opacity="${.47+i*.21}"/>`)}
  </g>`);

const prismRay = icon(288,60,`<defs>
    ${linear("rainbow",["#ff6f9e","#fead66","#fff887","#ffffff","#a7ffcc","#87e2ff","#8886ff"])}
    <linearGradient id="glare" x2="0" y2="1">
      ${[0,.58,1,.58,0].map((opacity,i)=>`<stop offset="${i/4}" stop-color="#a4edff" stop-opacity="${opacity}"/>`).join("")}
    </linearGradient>
  </defs>
  <rect x="-144" y="-30" width="288" height="60" fill="url(#glare)" opacity=".46"/>
  ${svgPath("M-144-8 -50-13 144-4 144 4 -22 12 -144 8Z","url(#rainbow)")}
  <path d="M-144 0H144" stroke="#fff" stroke-width="4"/>
  ${repeat(4,i=>gleam(i*68-110,i%2 ? 9 : -9,i%2 ? .72 : 1.2,"#fff"))}`);

const starFall = icon(88,224,`
  ${inks("meteor")}
  ${svgPath("M-27 67 -37 18 -19 42 -22-74 -10-48 0-112 12-30 26-72 23 29 38 4 30 75Z", "url(#fire)")}
  ${svgPath("M-20 76 -14-12 -10 13 0-80 12 24 22 4 19 78Z","#fff3a5")}
  <g transform="translate(0 70)">
    <circle r="37" fill="url(#aura)"/>
    ${svgPath("M-29-15 -9-27 12-27 31-7 21 20 -5 34 -23 16Z", "#612446", "#fffba2", 3)}
    ${svgPath("M-25-16 -10-21 -2-12 -6 0 -18-4 -23 4M5-22 13-23 22-13 9-15Z", "#d63639")}
    ${svgPath("M-17 16 -9 7 -10 0 -3 5 8-20 5 6 19 11 3 10 -3 24 -5 11Z", "#ffaa3d")}
    ${gleam(0,7,1.5)}
  </g>`);

const wildfire = icon(296,114,`
  <defs>
    ${linear("trail",["#ac183a","#f13314","#ff9218","#ffe387"],true)}
    <linearGradient id="heat" x2="0" y2="1">${[0,.5,1,.5,0].map((a,i)=>
      `<stop offset="${i/4}" stop-color="#ff5a1c" stop-opacity="${a}"/>`).join("")}</linearGradient>
  </defs>
  <rect x="-148" y="-55" width="296" height="110" fill="url(#heat)" opacity=".46"/>
  ${orbit(2,svgPath("M-141-21 Q-95-49 -57-24L-75-44 Q-51-20 16-17Q-2-17 -16-36Q32-12 83-24L47-46Q104-36 143 0L-93 4Q-86-7-141-21", "url(#trail)") +
    svgPath("M-117-31Q-87-52-69-35Q-91-42-117-31 M-51-42Q-15-29 16-36Q-7-22-51-42M46-22Q99-24 137-12Q120-24 46-22", "#ffb329"))}
  ${svgPath("M-144 4 Q-85-3-105-18 Q-70-6-37-12L-58-21Q-12-5 20-9 L3-15 Q38-19 120-2L143 1Q101 4 68 19Q59 13 75 9L7 16 -22 9Q-37 7-84 18L-75 8Z", "#ffd744")}
  ${svgPath("M-140 2 Q-31-9 77-5L52-8 142 1 -18 7 18 1Z","#fff4ba")}
  ${repeat(8,i=>gleam(i*34-121,i%2?30+i*2:-32-i*2,.4+i*.085,"#ffda7f"))}`);

const crescent = icon(216,216,`
  <defs>${linear("swipe",["#ffffee","#ffd07d","#f78747","#b23d25"])}</defs>
  ${orbit(3,svgPath("M0-99Q54-107 88-37Q60-85 0-87Z","url(#swipe)") +
    svgPath("M3-96Q45-102 73-63Q49-93 2-90Z","#ffffda") +
    svgPath("M1-83Q44-86 70-42Q36-82 12-70ZM-2-102Q46-115 92-56Q59-96 10-101Z","#ffc964") +
    gleam(0,-96,1.15))}`);

const tendrils = icon(218,218,`
  <defs>${linear("stem", ["#c4f780","#42e994","#176c58"])}</defs>
  ${orbit(5,
    svgPath("M-5-20C-66-76-7-105 11-85Q22-65 3-66Q-5-68 1-77Q-1-70 6-71Q16-75 5-85C-28-99-42-56-5-20","url(#stem)") +
    svgPath("M-28-49 -48-54 -31-56M-24-72Q-39-83-22-101L-21-85 -15-91 -17-80Z M-15-34Q-3-66 4-45L-10-40Z M25-75Q22-46 11-44L18-61 13-64Z","#a1ff74")+
    svgPath("M-18-87Q-14-74-25-58Q-24-73-18-87 M-28-56Q-26-77-50-70Q-47-57-28-56Z","#50c768")+
    gleam(-36,-68,.58))}`);

export function spellTextures(): Record<string, Illustration> {
  const result: Record<string, Illustration> = {
    "vfx-rose": rose, "vfx-wave": shock, "vfx-flash": pulse, "vfx-arc": flash,
    "vfx-spiral": spiral, "vfx-trail": runeTrail, "vfx-ray": prismRay,
    "vfx-burst": impact, "vfx-fall": starFall,
    "vfx-firetrail": wildfire, "vfx-swipe": crescent, "vfx-tendrils": tendrils,
    "vfx-sword": icon(42,88, inks("blade") + sword),
    "vfx-ghost": icon(80,90, inks("ghost") + apparition),
    "vfx-shield": icon(92,92, inks("aegis") + shield),
    "vfx-ice": icon(32,56, inks("frost") + glyph(0,22,1,0,snowShard)),
    "vfx-orb": icon(100,100, inks("void") + '<circle r="49" fill="url(#aura)"/>' + vortex),
    "vfx-nova": icon(100,100, inks("nova") + burst),
    "vfx-vine": icon(82,88, inks("vine") + twig),
    "vfx-bird": icon(164,160, inks("phoenix") + glyph(0,0,1.9,0,phoenix)),
    "vfx-moon": icon(86,86, inks("comet") + moon),
    "vfx-rift": icon(112,112, inks("rift") + rift),
    "vfx-hourglass": icon(112,112, inks("hourglass") + hourglass),
  };
  for (const id of Object.keys(spellColors) as SpellId[]) result["sigil-" + id] = spellIcon(id);
  return result;
}
