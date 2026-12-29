import { gem, glow, gold, icon, linear, mirror, outline, repeat, spark, type Illustration } from "../vector";

const stone = linear("stone", ["#feffdb", "#bde1c9", "#639e97", "#325866", "#1b2b42"]);
const brass = linear("bronze", ["#612b28","#c96a2e","#ffe397","#ce7037","#783221","#a55a25","#ffe09a"], true);
const jade = linear("jade", ["#f9ffda", "#85efce", "#168982", "#114656", "#191f32"]);
const iron = linear("iron", ["#ffeed3", "#eceaff", "#9996c9", "#574774", "#30253c", "#997685"]);
const dusk = linear("dusk", ["#533d64", "#231937", "#10091f"]);
const bone = linear("bone", ["#fffff9", "#ffe0a0", "#ca7758", "#643148"]);

function arm(sign: number, swing: number) {
  const rock = "url(#stone)";
  return `<g transform="scale(${sign} 1)">
    <path ${outline} fill="url(#dusk)" d="M19-36L55-33 74-11 72 23 43 32 28 16Z"/>
    <g transform="translate(0 ${swing*sign})">
      <path ${outline} fill="${rock}" d="M24-26L42-45 62-43 69-34 75-37 81-12 65-3 30-9Z"/>
      <path fill="#294253" d="M58-41L67-29 74-33 78-18 58-26Z"/>
      <path fill="#82d5b1" d="M34-28L47-37 58-34 59-31 48-32Z"/>
      <path fill="#3b4c48" d="M57-44L59-36 53-30 58-33 61-30 61-37 64-38 61-42Z"/>
      <path fill="#14273e" d="M32-19L56-31 75-21 75-17 54-23 33-13Z"/>
      <path fill="#fec569" d="M40-24L55-34 76-24 55-30Z"/>
      <path fill="#f8f2d5" d="M30-28L43-43 62-41 66-36 49-38Z"/>
      <path ${outline} fill="url(#bronze)" d="M34-9L42-20 62-15 80-23 82-8 58 0 43-4Z"/>
      <path d="M42-17L62-12 79-20 78-17 62-9 43-14Z" fill="#fff3ac"/>
      <circle cx="70" cy="-12" r="4.5" fill="#5d3022" stroke="#fbe5a2" stroke-width="1.6"/>
      <path fill="url(#jade)" d="M45-12L49-10 47-6 42-8Z"/>
    </g>
    <g transform="translate(57 ${21+sign*swing*2}) rotate(${-12+sign*swing})">
      <path ${outline} fill="${rock}" d="M-17-19L15-24 26-15 24 16 13 21-17 16-25 5Z"/>
      <path fill="#213853" d="M-17-7Q-3-22 19-11L15 6-14 6Z"/>
      <path ${outline} fill="url(#bronze)" d="M-22-11L-15-20 16-22 24-14 21-5 2 1-17-4Z"/>
      <path d="M-15-17L13-20 20-15 8-17-16-13Z" fill="#fff2bc"/>
      <path d="M-11-9L-5-16H6L12-9 6-1H-4Z" fill="#23343f" stroke="#ffd984" stroke-width="1.8"/>
      <path d="M-6-9H6L0-4Z" fill="#62fff3"/>
      ${repeat(3,i=>`<g transform="translate(${i*13-11} ${i===1?3:0})">
        <path ${outline} fill="${rock}" d="M-7 2L-3-1 5 3 6 15 3 22-5 19Z"/>
        <path fill="#fdf8d3" d="M-5 3L-2 1 3 4 2 6-4 5Z"/>
        <path fill="#203344" d="M-5 10L1 12 5 9 5 16 2 20 1 14-4 13Z"/>
      </g>`)}
      <path ${outline} fill="${rock}" d="M-25-6L-14-4-12 6-21 14-28 5Z"/>
    </g>
  </g>`;
}

export function colossus(frame: number): Illustration {
  const swing = [-5,0,5,0][frame];
  const bob = [1,-3,1,4][frame];
  return icon(180,180,`<defs>${gold}${stone}${brass}${jade}${dusk}${glow("sun","#53ffff")}</defs>
  <ellipse cy="-8" rx="85" ry="80" fill="url(#sun)" opacity=".42"/>
  <g transform="translate(0 ${bob})">
    ${mirror(`<path ${outline} fill="url(#stone)" d="M3 38L22 29 36 38 32 59 38 68 20 72 8 66Z"/>
      <path fill="#17283c" d="M13 50L34 43 33 52 11 59Z"/>
      <path fill="#cef1cb" d="M17 60L29 56 35 66 28 61Z"/>
      <path ${outline} fill="url(#gilt)" d="M9 39L24 30 36 37 23 49Z"/>`)}
    <path ${outline} fill="url(#stone)" d="M-42-13L-23-30H23L42-13 35 25 13 50 0 56-13 50-35 25Z"/>
    <path fill="url(#dusk)" d="M-34 0L0 13 34 0 28 28 0 46-28 28Z"/>
    ${mirror(`<path fill="url(#gilt)" d="M4 43L26 24 35 8 29 31 8 47Z"/>`)}
    <g transform="translate(0 27)">
      <circle r="21" fill="url(#bronze)" stroke="#180d19" stroke-width="3"/>
      <circle r="15" fill="#122532" stroke="#ffe09f" stroke-width="2"/>
      <circle r="23" fill="url(#sun)" opacity=".87"/>
      <g transform="rotate(${frame*18})">
        ${repeat(5,n=>`<path transform="rotate(${n*72})" d="M1-13L6-10 8-5 5-6-1-4-6-7Z" fill="url(#jade)" stroke="#103444" stroke-width="1.2"/>`)}
      </g>
      <circle r="5.5" fill="#f7ffcf" stroke="#00ffdf" stroke-width="2"/>
    </g>
    <path ${outline} fill="url(#stone)" d="M-39-41L-22-54H22L39-41 34-5 22 4 0 15-22 4-34-5Z"/>
    <path d="M-36-28L0-19 36-28 30-5 0 9-30-5Z" fill="#10172c"/>
    ${mirror(`<ellipse cx="16" cy="-14" rx="18" ry="12" fill="url(#sun)"/>
      <path fill="#87ffed" d="M7-17L28-22 21-11 9-11Z"/>
      <path fill="#fffde4" d="M10-17L23-19 17-15 10-14Z"/>
      <path fill="url(#stone)" d="M3-6L9-9 21-4 27-9 24 1 4 11Z"/>
      <path fill="#1b3240" d="M9-6L13-4 12 4 8 6Z"/>
      <path ${outline} fill="url(#gilt)" d="M24-32L37-66 44-51 53-57 48-30 37-14Z"/>
      <path fill="#643243" d="M32-32L39-52 40-39 47-45 41-25Z"/>`)}
    <path ${outline} fill="url(#gilt)" d="M-40-45L-31-56-35-63H35L31-56 40-45 38-26 8-22 0 2-8-22-38-26Z"/>
    <path fill="url(#stone)" d="M-35-41L-27-52H27L35-41 32-31 0-28-32-31Z"/>
    <path fill="url(#jade)" d="M-32-42L-17-47 0-39 17-47 32-42 0-33Z"/>
    <path fill="#e8ffc9" d="M-25-50H25L0-44Z"/>
    <path ${outline} fill="url(#bronze)" d="M-15-56L0-78 15-56 0-25Z"/>
    <path d="M0-71L10-54 0-35-10-54Z" fill="#1c434c"/>
    ${gem(0,-54,1.05,"#39efcb")}
    <path d="M-36-33L-19-30-25-37-21-46M18-44L25-55 28-62" stroke="#293142" stroke-width="2.5" fill="none"/>
  </g>
  ${arm(-1,swing)}${arm(1,swing)}`);
}

function shell(x: number, y: number, angle: number, size = 1) {
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size})">
    <path d="M-11-8Q-3-3 12-10Q10 6 0 10Q-8 6-11-8Z" fill="url(#shell)" stroke="#112455" stroke-width="2.2"/>
    <path d="M-8-5Q-4 0 9-6L5 0-4 2Z" fill="#75fdea"/>
    <path fill="#f9fffc" d="M-5-3L2-3-3 0Z"/>
  </g>`;
}
export function serpent(frame: number): Illustration {
  const roll = [-4,0,4,0][frame];
  const lift = [0,-3,0,3][frame];
  const torso = "M-56-15C-63 5-31 15 9 11C62 3 84 48 37 60C0 70-51 53-22 32L7 17";
  return icon(180,180,`<defs>${gold}${bone}${brass}
    ${linear("shell",["#b1fff9","#1daabf","#2a63b2","#172f72"])}
    ${linear("pearl",["#fafff5","#fff4b3","#ff9365","#d13967","#7c1d62"])}
    ${linear("scales",["#a6f8ff","#3db7db","#3156a7","#29398a","#1b193c"])}
    ${linear("sail",["#fffcd6","#7afddb","#2bbaa7","#164374"])}
    ${glow("mist","#48ddd9")}${glow("eye","#f37d71")}
  </defs>
  <circle r="87" fill="url(#mist)" opacity=".5"/>
  <g transform="translate(-56 -7) rotate(${roll*3})">
    <path ${outline} fill="url(#sail)" d="M-5 7Q-31-10-22-45Q-8-34-8-27Q-4-43 17-48Q24-15 3 8Z"/>
    <path d="M-18-38L-3-11 0 0 11-38 5-17-1 5-19-20-9-15Z" fill="#196786"/>
  </g>
  <g fill="none" stroke-linecap="round" transform="translate(0 ${lift*.5})">
    <path d="${torso}" stroke="#090d26" stroke-width="41"/>
    <path d="${torso}" stroke="url(#scales)" stroke-width="34"/>
    <path d="M-65-10Q-58 24-18 20M31 5Q87 21 55 58" stroke="#7afcdd" stroke-width="3.5"/>
    <path d="M53 56C37 78-29 60-22 37" stroke="#84d0e1" stroke-width="10"/>
    <path d="M47 68C21 78-38 58-30 35" stroke="#27738e" stroke-width="4"/>
    <path d="M37 57L34 68M21 60L18 70M5 56L1 66M-8 52L-15 61M-16 43L-25 50" stroke="#194a86" stroke-width="3"/>
    <path d="M39 71Q16 78-10 67" stroke="#6bffff" stroke-width="2.5"/>
    <path d="M24 27Q44 19 44 38L38 42" stroke="#15265e" stroke-width="7"/>
  </g>
  <g transform="translate(0 ${lift*.5})">
    ${shell(43,55,-115,1.05)}${shell(56,47,-135,1.05)}
    ${shell(64,32,-164,1.06)}${shell(62,17,-205,.93)}
    ${shell(-18,46,-72,.94)}${shell(-2,53,-80,.92)}${shell(15,55,-90,.94)}${shell(30,53,-103,.84)}
    <path ${outline} fill="url(#sail)" d="M47 20L67 4 66 17 79 11Q74 28 54 31Z"/>
    <path fill="#fffdd8" d="M52 21L64 10 59 21 69 18 57 26Z"/>
  </g>
  <g transform="translate(${roll} ${lift}) rotate(${roll*.8})">
    <path ${outline} fill="url(#sail)" d="M-18 5Q-31 18-48 20L-37 29-49 41-26 39-15 56 16 44 39 27 24 1Z"/>
    <path ${outline} fill="url(#scales)" d="M-23 1Q-3 19-23 34L-27 44Q28 63 35 19L22-12Z"/>
    <path fill="#1d2e6a" d="M-4 7L25 5 24 27 14 39-9 40Q8 24-4 7Z"/>
    <path fill="url(#sail)" d="M-12 18Q7 25 21 17L3 32Z"/>
    <path ${outline} fill="url(#bronze)" d="M-18 28L-8 34 8 29 27 15 24 26 9 39-8 43-22 37Z"/>
    <circle cx="5" cy="34" r="8.5" fill="url(#pearl)" stroke="#381439" stroke-width="2"/>
    <circle cx="3" cy="31" r="2.5" fill="#fff"/>
    ${mirror(`<g transform="rotate(${lift*1.7} 20 -14)">
      <path ${outline} fill="url(#sail)" d="M18-29Q32-22 48-65L53-43 70-51 53-20 72-22Q62 5 30 7L34 20 11 4Z"/>
      <path d="M28-12L48-55 45-32 63-44 37-13 60-16 32 0Z" fill="#136787"/>
      <path d="M30-7L55-35 46-20ZM30-5L61-16 44-5Z" fill="#a2ffe8"/>
      <path fill="#ddffec" d="M47-56L46-35 51-42ZM52-27L65-46 55-37ZM56-15L69-20 57-8Z"/>
      <path fill="#3384a0" d="M39-10Q47-7 60-10L47-3 34-2Z"/>
    </g>`)}
    <path ${outline} fill="url(#scales)" d="M-35-20Q-30-52 0-54Q30-52 35-20L29-3 17 6 8 16-10 16-21 4-29-3Z"/>
    <g transform="scale(1 ${1+.025*lift})">
      <path ${outline} fill="#45102f" d="M-23-2L-14-9H13L23-2 15 22 0 26-15 22Z"/>
      <path fill="#cb2965" d="M-14 16Q-6 9 0 16Q6 9 14 16L0 23Z"/>
      <path fill="#ff8b8f" d="M-10 16L-4 14-1 17-7 17Z"/>
    </g>
    ${mirror(`<path fill="#10132d" d="M2-19L29-31 25-13 17-5 5-8Z"/>
      <circle cx="15" cy="-15" r="16" fill="url(#eye)"/>
      <path fill="#ffcf4d" d="M7-16L25-23Q23-8 10-10Z"/>
      <path fill="#381333" d="M14-18L18-20 16-11Z"/>
      <path ${outline} fill="url(#bone)" d="M12-1L24-5Q24 11 12 16Q15 8 12-1Z"/>
      <path fill="#ffebc8" d="M4-1L10-2 8 7Z"/>
      <path d="M6-27L31-43 26-32Z" fill="#95fcee"/>`)}
    <path ${outline} fill="url(#sail)" d="M-16-8L0-16 16-8 12-1 0 2-12-1Z"/>
    ${mirror('<path fill="#103b63" d="M3-6L11-9 9-4 4-3Z"/>')}
    ${mirror(`<path fill="url(#shell)" d="M8-31L26-42 20-32 10-26 6-28Z"/>
      <path d="M9-29L22-36 15-30 10-28Z" fill="#cbffff"/>`)}
    <path ${outline} fill="url(#bronze)" d="M-8-34L-24-39-32-60-12-49 0-77 12-49 32-60 24-39 8-34 0-21Z"/>
    <path fill="#1e346d" d="M-20-43L-24-51-8-40 0-63 8-40 24-51 20-43 0-32Z"/>
    <path fill="#ffefbc" d="M-9-49L0-74 9-49 0-63Z"/>
    ${gem(0,-45,1.24,"#ff7593")}
    ${mirror(`<path d="M15-4C42-16 38 29 61 9Q69 1 61-6" stroke="#0b203e" stroke-width="6" fill="none"/>
      <path d="M15-4C42-16 38 29 61 9Q69 1 61-6" stroke="#92ffe6" stroke-width="2.7" fill="none"/>
      ${gem(61,-5,.62,"#ff7975")}`)}
  </g>`);
}

export function wyrm(frame: number): Illustration {
  const flap = [0, 8, 0, -8][frame];
  const breathe = [-3, 0, 3, 0][frame];
  return icon(180,180,`<defs>${gold}${dusk}${bone}${iron}
    ${linear("coals",["#e14442","#701637","#360f2b","#190d20"])}
    ${linear("pyre",["#fb844d","#ff3214","#d20d29","#591237"])}
    ${linear("obsidian",["#91819e","#493953","#2b203b","#140e22","#5e1a2d"])}
    ${linear("magma",["#fffc9e","#ff9918","#ec3515","#bc0e21","#380d2a"])}
    ${linear("horn",["#fff5c7","#d65939","#861934","#341d36","#120e20"])}
    ${glow("lava","#ff4621")}
    ${glow("furnace","#ffbc34")}
  </defs>
  <ellipse cy="6" rx="88" ry="80" fill="url(#lava)" opacity=".75"/>
  ${mirror(`<g transform="rotate(${flap} 19 1)">
    <path ${outline} fill="url(#pyre)" d="M24-8C38-60 57-42 67-76L73-54Q83-39 81-22L77-7 83 0 75 28 82 44 69 38 62 49 51 34 32 49Z"/>
    <path fill="url(#magma)" d="M42-34L64-56 61-38 72-45 76-11 66 10 64-27 48 13Z"/>
    <path fill="#55102c" d="M58-28L67-21Q80-5 74 19L79 37 67 27 59 42 45 25Z"/>
    <path fill="url(#magma)" d="M51-8Q62 7 60 24L70 16 67-8Q76 8 70 22L73 30 65 27 60 38 55 26Z"/>
    <path ${outline} fill="url(#obsidian)" d="M24-4Q39-38 59-37L67-65 68-37Q83-23 79 6L69-19 71 12 61-3 52 30 52-16 32 15Z"/>
    <path fill="url(#iron)" d="M39-25L58-35 65-52 64-32 75-19 60-26 55-13 55-25 40-17Z"/>
    <path fill="#ffba38" d="M43-22L57-30 65-29 59-25 55-8 55-23Z"/>
    <path fill="#ec4a1c" d="M61-18L65-20 68 4 65-3ZM36-10L51-17 43 8Z"/>
    <path fill="#ffec7b" d="M60 34L62 14 65 23 69 17 67 25 71 29 64 26Z"/>
    <path ${outline} fill="url(#horn)" d="M49-30L61-39 69-31 63-23 55-21Z"/>
    <path fill="#ffce66" d="M54-31L60-36 65-32 61-33Z"/>
  </g>`)}
  <g transform="translate(0 ${breathe})">
    <path ${outline} fill="url(#coals)" d="M-35-10Q-51 9-33 50L-41 65-24 60-22 67 0 78 22 67 24 60 41 65 33 50Q51 9 35-10Z"/>
    ${mirror(`<path ${outline} fill="url(#obsidian)" d="M13 16L36 7 53 20 46 23 55 31 45 38 41 52 21 47Z"/>
      <path fill="#ff451d" d="M25 18L38 11 48 19 35 17 29 34Z"/>
      <path ${outline} fill="url(#bone)" d="M31 33L39 35 39 29 49 34 51 30 57 45 54 52 48 43 44 54 39 45 32 52 28 42Z"/>
      <path fill="#ffda6c" d="M10 53L28 51 18 63 18 56 0 70Z"/>`)}
    <path ${outline} fill="url(#obsidian)" d="M-27 23L0 36 27 23 23 49 0 69-23 49Z"/>
    <ellipse cy="47" rx="24" ry="25" fill="url(#lava)"/>
    <path fill="url(#magma)" d="M-18 26L0 34 18 26 16 47 0 65-16 47Z"/>
    <ellipse cy="47" rx="8" ry="${10+breathe*.75}" fill="#ffea57"/>
    <ellipse cy="47" rx="4" ry="${7+breathe*.75}" fill="#ffffe3"/>
    ${mirror(`<path fill="#2b132a" d="M4 43L12 32 28 25 24 40 20 41 23 46 7 57 13 44 19 39Z"/>
      <path fill="url(#iron)" d="M9 39L19 33 24 29 22 35ZM9 53L17 43 21 44Z"/>
      <path fill="#ffba4c" d="M2 65L19 52 11 62 10 59Z"/>
      <path ${outline} fill="url(#horn)" d="M14-18Q39-44 30-74Q46-66 45-56L49-59 46-42Q49-36 35-21L48-27 42-15 18 1Z"/>
      <path fill="#47172c" d="M19-22Q39-37 34-68L41-57 39-39 32-31 43-33 26-15Z"/>
      <path fill="#ffca62" d="M19-21L38-44 36-34 19-17Z"/>
      <path fill="#ee5317" d="M32-53L44-48 32-49ZM30-44L43-39 30-40Z"/>
      <path fill="url(#iron)" d="M35-66L39-60 42-55 38-56Z"/>
      <path ${outline} fill="url(#pyre)" d="M20-12L49-21 42-6 53-6 44 8 48 14 30 12 28 25 17 11Z"/>`)}
    <path ${outline} fill="url(#obsidian)" d="M-32-12L-37-32-24-26-17-42-10-36 0-56 10-36 17-42 24-26 37-32 32-12 28 4 14 20H-14L-28 4Z"/>
    <path fill="url(#magma)" d="M-26-25L-19-21-15-37-8-25 0-47 8-25 15-37 19-21 26-25 11-15 0-6-11-15Z"/>
    <path ${outline} fill="url(#obsidian)" d="M-11-29L0-53 11-29 0-13Z"/>
    <path d="M0-47L6-30 0-20-5-29Z" fill="url(#iron)"/>
    <path fill="#ffd55c" d="M0-36L3-26 0-21-2-25Z"/>
    <g transform="translate(0 ${breathe*.7})">
      <path ${outline} fill="#19091e" d="M-21-1L-14 29 0 37 14 29 21-1Z"/>
      <path fill="#9d1633" d="M-14 18Q0 8 14 18L0 33Z"/>
      <circle cy="22" r="20" fill="url(#lava)"/>
      <path fill="#ff6821" d="M-8 24Q-13 17-6 12L-7 19 1 ${9-breathe} 5 21 10 15Q14 20 5 28L0 32Z"/>
      <path fill="#ffea65" d="M-5 25L0 ${16-breathe} 5 24 1 30Z"/>
      <path fill="#ffeed0" d="M-14 23L-16 16-9 21-7 18-3 28ZM10 22L16 16 14 24 5 28 7 19Z"/>
      <path fill="url(#obsidian)" d="M-17 22L0 30 17 22 13 31 0 38-13 31Z"/>
    </g>
    ${mirror(`<path ${outline} fill="#180c21" d="M2-10L31-19 30-3 19 4 8 2Z"/>
      <ellipse cx="15" cy="-6" rx="14" ry="12" fill="url(#lava)"/>
      <path fill="#ffbe0b" d="M6-8L28-15Q24-2 13-2Z"/>
      <path fill="#ffffc7" d="M8-8L19-11 17-6 12-6Z"/>
      <path fill="#511028" d="M17-12L20-13 18-4Z"/>
      <path fill="#ee611d" d="M1-12L32-27 29-20Z"/>
      <path ${outline} fill="url(#bone)" d="M11 6L21 1 22 11 16 21 15 12Z"/>
      <path fill="#ffe7b4" d="M4 8L11 6 8 14Z"/>`)}
    <path ${outline} fill="url(#coals)" d="M-19 3L0-9 19 3 12 9 0 11-12 9Z"/>
    <path fill="url(#pyre)" d="M0-7L4-1 2 8-2 8-4-1Z"/>
    ${mirror('<path fill="#ffbd2e" d="M6 2L14 1 11 6 6 7Z"/>')}
  </g>`);
}

function feather(x: number, y: number, angle: number, size: number, dark: boolean) {
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size})">
    <path ${outline} fill="url(#${dark ? "ebony" : "plume"})" d="M0 0Q-17-7-11-33L-7-30-11-41-6-55-4-49 2-68Q11-53 10-29L7-24 12-25Q12-9 0 0Z"/>
    <path fill="${dark ? "#150f38" : "#947ecd"}" d="M0-3Q-10-14-8-30L-4-21-6-42-1-35 2-60 1-19Z"/>
    <path fill="${dark ? "#e497ff" : "#ffffed"}" d="M-3-10L-3-27 1-52 1-32 7-42 2-26 7-31 1-16Z"/>
    <path fill="${dark ? "#9c46ba" : "#c4ceff"}" d="M4-9L8-25 10-15Z"/>
  </g>`;
}
function wing(sign: number, shift: number) {
  const dark = sign === 1;
  return `<g transform="scale(${sign} 1)">
    <g transform="rotate(${shift} 19 0)">
      ${feather(19,0,33,.98,dark)}${feather(26,3,48,1.02,dark)}${feather(29,4,62,.84,dark)}
      <path ${outline} fill="url(#gilt)" d="M13 1L33-24 44-18 56-22 44-10 36-11 28 13Z"/>
    </g>
    <g transform="rotate(${-shift} 19 0)">
      ${feather(23,2,85,.92,dark)}${feather(23,5,101,.8,dark)}${feather(20,6,117,.73,dark)}
      <path ${outline} fill="url(#rose)" d="M33 1L51-9 62-7 52 2 58 4 49 13 39 16Z"/>
      <path fill="#fff4c2" d="M38 2L55-6 49-1Z"/>
      ${gem(43,6,.81,dark ? "#f63cac" : "#58faff")}
    </g>
    <g transform="rotate(${shift} 20 20)">
      ${feather(18,17,126,.86,dark)}${feather(20,17,145,.95,dark)}${feather(16,19,159,.78,dark)}
    </g>
  </g>`;
}

export function seraph(frame: number): Illustration {
  const sway = [0, 4, 0, -4][frame];
  const rise = [2, 0, -2, 0][frame];
  return icon(180,180,`<defs>${gold}${dusk}${iron}
    ${linear("rose",["#ffe9cc","#fcc590","#e27a70","#993564","#63254d","#fcaa92"],true)}
    ${linear("rapier",["#81d7ff","#faffff","#f6e7ff","#be82ed","#6934ac"],true)}
    ${linear("plume",["#fff9ff","#f3ddfb","#b392dc","#604f91"])}
    ${linear("ebony",["#b965ab","#62367f","#2e1746","#181732"])}
    ${linear("tress",["#fffed8","#f7b977","#c76c67","#611b57"])}
    ${glow("aura","#b95dff")}${glow("eve","#ff529a")}
  </defs>
  <circle r="86" fill="url(#aura)" opacity=".7"/>
  <g transform="translate(0 -28) rotate(${sway*1.5})" stroke="#ffd281" fill="none">
    <path d="M-46-14A49 49 0 0 1 24-42M32-35A49 49 0 0 1 47 5M-46-5A49 49 0 0 0 46 18" stroke="url(#gilt)" stroke-width="4.6"/>
    <path d="M-39-18A43 43 0 0 1 20-38M29-32A43 43 0 0 1 39-17" stroke="#ffe8bf" stroke-width="1.7"/>
    ${mirror(`<g transform="translate(36 -35) scale(.95)" fill="#fffac7">${spark}</g>`)}
    <path d="M0-57L7-49 0-36-7-49Z" fill="url(#rose)"/>
    <path d="M0-53L4-48 0-42-4-48Z" fill="#ffedc9"/>
  </g>
  ${wing(-1,sway)}${wing(1,sway)}
  <g transform="translate(0 ${rise})">
    <path ${outline} fill="url(#ebony)" d="M-18-4Q-24 19-35 47L-26 45-28 64-18 56-9 73 0 68 9 73 18 56 28 64 26 45 35 47Q24 19 18-4Z"/>
    ${mirror(`<g transform="rotate(${sway} 20 18)">
      <path ${outline} fill="url(#rose)" d="M18 12Q29 30 52 33Q47 40 50 45L37 41Q54 52 52 63L43 58 41 68Q37 54 21 45Z"/>
      <path fill="#832968" d="M25 19L46 35 35 34 44 42 35 39 47 57 36 48 29 47Z"/>
      <path fill="#ffce97" d="M24 23L48 34 42 35Z"/>
    </g>`)}
    ${mirror(`<path fill="url(#gilt)" d="M21 16L19 38 29 44 20 44 24 56 17 51 10 65 17 35Z"/>
      <path ${outline} fill="url(#tress)" d="M9-37Q38-42 33-6Q29 9 42 19Q20 20 14 5L13 21Q1 14 1-5Z"/>
      <path fill="#ffd289" d="M21-33L31-13Q24-2 34 12Q21 3 25-9Z"/>`)}
    <path ${outline} fill="url(#dusk)" d="M-26 3L-17-7H17L26 3 12 13 9 23 19 33 0 59-19 33-9 23-12 13Z"/>
    ${mirror(`<path fill="url(#gilt)" d="M0 16L24 3 14 17 9 16 0 23Z"/>
      <path ${outline} fill="url(#plume)" d="M15-5L26-11 38 2 32 2 38 14 22 9 17 4Z"/>
      <path ${outline} fill="url(#ebony)" d="M20 6L30 11 36 25 28 32 16 17Z"/>
      <path ${outline} fill="url(#gilt)" d="M13 17L23 13 31 27 19 31Z"/>
      <path ${outline} fill="url(#plume)" d="M7 21L19 15 23 23 14 27 7 27Z"/>`)}
    <path ${outline} fill="url(#dusk)" d="M-24-27Q0-51 24-27L21-9 0 8-21-9Z"/>
    <path fill="#311451" d="M-15-24Q0-33 17-23L12-5 0 3-12-4Z"/>
    <path ${outline} fill="url(#tress)" d="M-30-21Q-29-48 0-48Q30-48 30-21L26 4Q15-1 12-23L-2-12 1-22-17-14-23 2Z"/>
    ${mirror(`<path fill="#ffefbb" d="M7-44L24-37 28-19 18-33 3-37Z"/>
      <ellipse cx="10" cy="-9" rx="12" ry="11" fill="url(#eve)"/>
      <path fill="#fff0c4" d="M4-9L16-13 19-15Q17-6 8-6Z"/>`)}
    <path ${outline} fill="url(#rose)" d="M-27-40L-12-33 0-58 12-33 27-40 19-24 7-24 0-14-7-24-19-24Z"/>
    ${mirror(`<path d="M1-55L12-30 23-36 17-28 10-26Z" fill="#ffeab1"/>
      <path fill="#ff8baf" d="M8-5L13-8 12-2 9 0Z"/>`)}
    ${gem(0,-34,1.5,"#c674ff")}
    <g transform="translate(0 ${sway*.5})">
      <circle cy="29" r="29" fill="url(#eve)"/>
      <path ${outline} fill="url(#rapier)" d="M-9 38L0 19 9 38 6 57 0 79-6 57Z"/>
      <path d="M-6 39L0 31 0 72-3 55Z" fill="#f2ffff"/>
      <path d="M0 45L6 39 2 58 0 72Z" fill="#8d3be2"/>
      <path ${outline} fill="url(#rose)" d="M0 22L13 31 29 23 26 34 16 40 0 35-16 40-26 34-29 23-13 31Z"/>
      <path fill="#fff3b7" d="M-25 28L-12 34 0 26 12 34 25 28 18 36 0 32-18 36Z"/>
      ${gem(0,30,1.04,"#ff2570")}
    </g>
  </g>`);
}
