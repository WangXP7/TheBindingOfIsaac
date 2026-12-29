import { enamel, gem, glow, gold, icon, linear, mirror, orbit, outline, repeat, spark } from "./vector";

export function gate(kind: "normal" | "treasure" | "boss" | "sealed" | "visited") {
  const hue = { normal: "#72fff6", treasure: "#ffcc5c", boss: "#ff5562", sealed: "#ff503e", visited: "#76a1c4" }[kind];
  const sign = {
    normal: '<path d="M-13 48L0 37 13 48 0 43Z" fill="#f3ffff"/>',
    visited: '<path d="M-13 46L-4 53 11 37" fill="none" stroke="#c5e1ed" stroke-width="4"/>',
    treasure: gem(0, 45, 1.2, hue),
    boss: '<path d="M-16 34L-12 50-9 42 0 30 9 42 12 50 16 34 8 56H-8Z" fill="#ffe3b6"/>',
    sealed: '<rect x="-7" y="31" width="14" height="17" rx="7" fill="none" stroke="#ffb276" stroke-width="4"/><rect x="-12" y="40" width="24" height="18" rx="4" fill="#ffa778"/><path d="M-2 45H2V53H-2Z" fill="#632137"/>',
  }[kind];
  return { width: 184, height: 146, body: `<defs>
    ${gold}${enamel}${glow("gateLight", hue)}
    <linearGradient id="stair" x2="0" y2="1"><stop stop-color="${hue}" stop-opacity=".9"/><stop offset="1" stop-color="${hue}" stop-opacity="0"/></linearGradient>
    ${linear("bastion", ["#a4c7cd","#364c68","#172439","#040c1b"],true)}
  </defs>
  <g transform="translate(92)">
    <path d="M-76 0H76V62L59 72H-59L-76 62Z" fill="#060a18" stroke="#020410" stroke-width="5"/>
    <path d="M-54 60V7H54V60Z" fill="${hue}" opacity=".17"/>
    ${kind === "sealed" ? `
      ${repeat(7,i=>`<path d="M${-50+i*16} 2v54l3 9 4-9V2Z" fill="url(#bastion)" stroke="#03081a" stroke-width="2"/>`)}
      <path d="M-55 13L51 60M55 13L-51 60" fill="none" stroke="#bd7242" stroke-width="5" stroke-dasharray="9 2"/>
      <circle cy="45" r="21" fill="#331520" stroke="#b9463b" stroke-width="3"/>` :
    `<path fill="url(#stair)" opacity=".75" d="M-45 17H45L71 143H-71Z"/>
     <path fill="none" stroke="${hue}" stroke-width="3" opacity=".65" d="M-54 56H54M-56 64H56M-61 74H61"/>
     <path fill="#080d1c" fill-opacity=".7" d="M-49 62V19H49V62L0 54Z"/>
     <path fill="${hue}" d="M-22 97L0 80 22 97 0 88ZM-14 108L0 98 14 108 0 104Z"/>
     <ellipse cy="49" rx="85" ry="60" fill="url(#gateLight)" opacity=".64"/>`}
    ${mirror(`<path d="M50 0H79V61L70 78 48 69Z" fill="url(#bastion)" ${outline}/>
      <path d="M56 0H75V61L65 70 56 62Z" fill="url(#enamel)" stroke="#050716" stroke-width="2"/>
      <path d="M49 15H80V22H49ZM49 55H80V63H49Z" fill="url(#gilt)" stroke="#30182b" stroke-width="2"/>
      ${gem(65,38,1.1,hue)}`)}
    <path d="M-85 1H85V10L67 15H20L0 26-20 15H-67L-85 10Z" fill="url(#enamel)" ${outline}/>
    <path d="M-59 11H-20L0 23 20 11H59" stroke="${hue}" stroke-width="3" fill="none"/>
    ${sign}
  </g>` };
}

export function brazier(level: number) {
  const light = ["#ff9a34","#70eaff","#ff582d"][level-1];
  return icon(108, 108, `<defs>${glow("light", light)}${linear("flame", [light, "#fff29a"])}</defs>
   <circle r="54" fill="url(#light)" opacity=".68"/>
   <path fill="url(#flame)" d="M-12 12Q-15 6-9-7L-6 1Q2-7-3-21Q10-14 9 1L13-3Q17 11 6 15Z"/>
   <path fill="#fff8d5" d="M-7 12Q-4 7 2-4Q11 13 3 14Z"/>
   <circle cx="-8" cy="-24" r="1.6" fill="#ffecbd"/><circle cx="8" cy="-13" r="1.2" fill="#ffdb92"/>`);
}

export function orb(hue: string, hostile = false) {
  return icon(46, 46, `<defs>${glow("a", hue)}${linear("b", ["#fffff7",hue,hostile ? "#c2173a":"#138fa9"])}</defs>
   <circle r="23" fill="url(#a)"/><circle r="9" fill="url(#b)" stroke="${hostile ? "#770f32":"#ddffff"}" stroke-width="2"/>
   <circle r="5.2" fill="${hostile ? "#ffe997":"#d5fffc"}"/><circle cx="-3" cy="-3" r="2.6" fill="white"/>`);
}

export function magicCircle(color: string, hatch = false) {
  return icon(162, 162, `<defs>${glow("a", color)}${gold}${enamel}</defs>
    <circle r="81" fill="url(#a)"/>
    <g stroke="${color}" stroke-width="2">
      <circle r="54" fill="#030a18" fill-opacity="${hatch ? 1 : .24}"/>
      <circle r="62" fill="none" stroke-width="4" stroke-dasharray="1 9"/>
      <circle r="47" fill="none" stroke-dasharray="24 5"/>
      ${orbit(8, '<path d="M0-70L6-55 0-49-6-55Z" fill="#0d1a29"/>')}
    </g>
    ${hatch ? `<g fill="${color}">${repeat(3,i=>`<path transform="translate(0 ${i*15-20})" d="M-22-8L0 2 22-8 0 10Z"/>`)}</g>` :
      `<ellipse cy="33" rx="43" ry="14" fill="#060d23" opacity=".78"/>
      <path d="M-34 31L-21 22-25 3H25L21 22 34 31 0 41Z" ${outline} fill="url(#enamel)"/>
      <path d="M-34 0L0-12 34 0V9L0 21-34 9Z" ${outline} fill="url(#gilt)"/>
      <path d="M-29 0L0-9 29 0 0 10Z" fill="#36243a"/>
      ${gem(0,22,.82,color)}`}
  `);
}

export const fx = {
  shadow: icon(96,44, `<defs>${glow("s","#00010e")}</defs><ellipse rx="48" ry="22" fill="url(#s)"/><ellipse rx="31" ry="11" fill="#010616" opacity=".52"/>`),
  candle: icon(164,164, `<defs>${glow("s","#ffac42")}</defs><circle r="82" fill="url(#s)"/>`),
  shine: icon(24,24, `<g fill="#fff9ca">${spark}</g>`),
  shard: icon(18,18, '<path d="M0-8 4 1 0 8-4 0Z" fill="#fff"/>'),
  wake: icon(24,24, `<defs>${glow("s","#ffffff")}</defs><circle r="12" fill="url(#s)"/>`),
  seal: magicCircle("#79feef",true),
  "enemy-projectile": orb("#ff3146",true),
  tear: orb("#63fcff"),
  sunburst: orb("#ffc548"),
  shroud: icon(158,158, `<defs>${glow("s","#af93ff")}</defs><circle r="79" fill="url(#s)"/><circle r="58" stroke="#fca8ff" fill="none" stroke-width="2" stroke-dasharray="5 8"/>`),
  "ring-tip": icon(184,184, `<g stroke="#ff3b46" fill="none"><circle r="76" stroke-width="3"/><circle r="68" stroke-dasharray="8 7" stroke-width="2"/>${orbit(12,'<path d="M-7-78L0-90 7-78" stroke-width="3"/>')}</g>`),
  "charge-tip": {width: 354, height: 78, body: `<defs>
    <linearGradient id="hot"><stop stop-color="#ff322c" stop-opacity=".06"/><stop offset="1" stop-color="#ff4e2e" stop-opacity=".41"/></linearGradient>
    </defs><path d="M0 5H310L351 39 310 73H0Z" fill="url(#hot)"/>
    <path d="M0 5H310L351 39 310 73H0" fill="none" stroke="#ff724b" stroke-width="3" stroke-dasharray="11 5"/>
    ${repeat(5,i=>`<path d="M${54+i*59} 24l15 15-15 15" fill="none" stroke="#ffa265" stroke-width="4"/>`)}` },
};
