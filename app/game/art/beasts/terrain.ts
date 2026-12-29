import { glow, linear, orbit, repeat, spark, type Illustration } from "../vector";

// One corner, reflected around both axes. The mask leaves four 180px clear
// entrances, the central sigil and the physical perimeter free of texture.
function cavern() {
  const crystal = (x: number, y: number, turn: number, scale: number) => `
    <g transform="translate(${x} ${y}) rotate(${turn}) scale(${scale})">
      <path fill="url(#quartz)" stroke="#0d2639" stroke-width="1.5" d="M-7 0L-9-24 0-40 9-24 6 0Z"/>
      <path fill="#cdfadb" d="M-6-2L-7-23 0-37-2-24Z"/>
      <path fill="#104965" d="M0-35L8-24 4-5 0-24Z"/>
    </g>`;
  return `<defs>${linear("quartz",["#f6f7cd","#6be5cc","#118995","#133549"])}</defs>
  <path fill="#0e282e" d="M0 0H187L166 14 114 9 99 26 87 19 57 41 31 34 10 105 0 134Z"/>
  <path fill="#154949" d="M0 25L77 3 39 23 35 44 29 29 11 79Z"/>
  <path d="M7 128Q16 47 99 12Q81 28 74 40L91 36Q63 60 56 48Q17 85 7 128M42 17Q101 14 157 9L117 16 108 27 112 18Z" fill="#439276"/>
  <ellipse cx="47" cy="50" rx="110" ry="99" fill="url(#fog)" opacity=".47"/>
  ${crystal(23,33,119,.91)}${crystal(29,36,150,1.28)}${crystal(27,37,185,.71)}
  ${crystal(112,4,133,.72)}${crystal(122,4,110,.52)}${crystal(8,121,96,.56)}
  <path d="M80 19L147 12 194 20 175 26 194 14 269 19 295 5" stroke="#5ae5c6" fill="none" stroke-width="1.6" opacity=".43"/>
  ${repeat(16,i=>`<path transform="translate(${44+i*14} ${14+(i*67)%30}) rotate(${34+i*39})" d="M-3 0L1-7 4 1Z" fill="${i%3?"#6eae8e":"#4adaaf"}" opacity=".44"/>`)}`;
}

function shore() {
  return `<path d="M0 0H286Q228 28 197 13T117 18Q59 61 34 69Q21 78 0 158Z" fill="#13436b"/>
    <path d="M0 0H146Q107 10 91 25T29 52L0 102Z" fill="#126b8a"/>
    <ellipse cx="26" cy="42" rx="154" ry="101" fill="url(#fog)" opacity=".52"/>
    ${repeat(3,i=>`<g transform="translate(${i*9} ${i*7})">
      <path d="M-1 128Q9 90 25 63C8 73 11 38 35 46C32 47 29 49 32 53Q51 50 65 34Q74 20 83 25Q109 7 136 9T188 13Q206 16 227 9" fill="none" stroke="#91f0ff" stroke-width="${2.3-i*.5}" opacity="${.78-i*.13}"/>
    </g>`)}
    <path fill="#b6f7ff" d="M57 28C15 47 24 15 45 21Q33 26 40 30Q46 33 57 28M74 63Q120 11 143 37Q133 30 114 39Z"/>
    <path fill="#509dc5" d="M0 33L27 5 71 4 33 13ZM9 127L35 87 24 121Z"/>
    ${repeat(17,i=>`<circle cx="${55+i*12}" cy="${12+(i*31)%27}" r="${1+i%3}" fill="none" stroke="#adeaff" stroke-width="1.5" opacity=".49"/>`)}
    <path fill="none" stroke="#b1eaff" stroke-width="1.4" d="M57 103Q72 112 89 103M62 99Q70 104 85 100M166 44Q192 35 215 42M220 32Q238 39 261 32"/>`;
}

function cinder() {
  const cracks = "M10 0L45 41 102 26 127 31 203 0M44 40L87 76 113 73 137 111M88 76L93 99 65 142M61 0L70 16 106 25M136 26L176 44 217 42 275 83M0 138L33 92 35 61 45 41";
  return `<defs>${linear("magma",["#ffac57","#fa4b1b","#8d1e2c"])}</defs>
    <path fill="#26121d" d="M-1-1H214L145 21 169 28 98 40 34 78-1 142Z"/>
    <ellipse cx="22" cy="12" rx="228" ry="164" fill="url(#fog)" opacity=".56"/>
    <path d="${cracks}" stroke="#190e20" stroke-width="10" fill="none"/>
    <path d="${cracks}" stroke="url(#magma)" stroke-width="3.9" fill="none"/>
    <path d="M45 42L103 26 114 31M45 42L15 5M34 64L47 39M135 28L173 42 201 42" stroke="#ffd465" stroke-width="1.75" fill="none"/>
    <path d="M109 31L145 45 172 42 188 77M29 93L46 116 45 142M66 142L77 117 99 116M212 39L265 27 293 1" stroke="#cf4d36" fill="none"/>
    <path d="M20 20L49 35 3 77ZM58 45L101 34 84 66ZM5 125L4 75 26 77 30 91Z" fill="#361926"/>
    ${repeat(13,i=>`<path d="M0 0L4-2 7 2 2 4Z" transform="translate(${i*19+7} ${6+(i*23)%59}) rotate(${i*19})" fill="${i%3?"#693c44":"#ff9243"}"/>`)}`;
}

function firmament() {
  return `<ellipse cx="75" cy="38" rx="246" ry="155" fill="url(#fog)" opacity=".45"/>
    <g transform="translate(25 29) rotate(16)" stroke="#e3b3ff" stroke-width="1.4" fill="none">
      <circle r="56" opacity=".85"/><circle r="51" stroke-dasharray="2 4"/><circle r="41" opacity=".38"/>
      ${orbit(8,'<path d="M0-66L4-52 0-44-4-52Z"/>')}
      <path fill="#ffde99" stroke="none" d="M19-26A31 31 0 1 0 27 12A27 27 0 0 1 19-26Z"/>
      <g fill="#fffae4" transform="translate(8 -1) scale(1.11)">${spark}</g>
    </g>
    <path d="M9 146L35 116 81 90 113 38 155 57 192 18 221 37 278 12M81 90L56 77M155 57L185 58 191 18" stroke="#e2b0ff" stroke-width="1.3" fill="none"/>
    ${[[9,146],[35,116],[81,90],[113,38],[155,57],[192,18],[221,37],[278,12],[185,58]].map(([x,y],i)=>`
      <g transform="translate(${x} ${y}) scale(${i%2?.49:.82})" fill="${i%3?"#fffac7":"#dcc7ff"}">
       <circle r="21" fill="url(#fog)"/>${spark}
      </g>`).join("")}
    ${repeat(23,i=>`<circle cx="${75+(i*97)%190}" cy="${8+(i*27)%63}" r="${.9+(i%3)*.35}" fill="#fce3ff" opacity=".8"/>`)}`;
}

const terrains = [
  { fog: "#61e9a9", draw: cavern },
  { fog: "#4af9ff", draw: shore },
  { fog: "#ff5024", draw: cinder },
  { fog: "#bb69ff", draw: firmament },
];

export function terrain(index: number): Illustration {
  const scene = terrains[index];
  return { width: 960, height: 640, body: `<defs>
    ${glow("fog", scene.fog)}
    <clipPath id="bounds"><rect x="60" y="60" width="840" height="520" rx="45"/></clipPath>
    <g id="edge">${scene.draw()}</g>
  </defs>
  <g clip-path="url(#bounds)" opacity=".72">
    ${repeat(4,i=>`<use xlink:href="#edge" transform="translate(${i%2?900:60} ${i>1?580:60}) scale(${i%2?-1:1} ${i>1?-1:1})"/>`)}
  </g>` };
}
