import { enamel, gem, glow, gold, icon, linear, mirror, orbit, outline, spark } from "./vector";

const inks = `<defs>${gold}${enamel}
  ${linear("scarlet", ["#ffab57", "#f33624", "#a51124", "#530c26"])}
  ${linear("coal", ["#1d1e32", "#080b1a", "#302034"])}
  ${linear("bone", ["#fff7d8", "#f4cca1", "#915d56"])}
  ${glow("fire", "#ff9930")}${glow("danger", "#ff223e")}${glow("luna", "#42eeff")}
  </defs>`;

export function wanderer(frame = 0, facingAway = false) {
  const stride = [0, 4, 0, -4][frame];
  const nod = frame % 2 ? -2 : 0;
  return icon(84, 84, `${inks}
  <g ${outline} fill="url(#coal)">
    <path d="M-13 16h11v${15 - stride}h-15l4-7Z"/>
    <path d="M12 16H2v${15 + stride}h15l-4-7Z"/>
  </g>
  <g transform="translate(0 ${nod})">
    <path ${outline} fill="url(#scarlet)" d="M-11 2C-27 6-26 22-36 22Q-20 33-3 21L13 24 19 15 13 3Z"/>
    <path ${outline} d="M-9 0-14 19Q2 26 14 19L10 2Z" fill="url(#coal)"/>
    <path d="M-12 16Q-5 19 12 17" stroke="#ffc36e" stroke-width="2" fill="none"/>
    <path d="M9 8L22 5 24 14 16 19Z" ${outline} fill="#4e2f31"/>
    <path ${outline} d="M-20 4Q-30-6-23-19Q-16-31-1-37Q17-33 23-19Q31-4 18 6L0 13Z" fill="url(#scarlet)"/>
    <path fill="#ffe8a1" d="M-22-11Q-26-24-1-35L9-29-1-31Q-14-25-22-11Z"/>
    <path fill="#781228" d="M-17-5Q-8-23 10-21L-3-24-11-19-7-25Q-17-19-17-5"/>
    ${facingAway ? `<path d="M-19-10Q-15 1 0 3L-5-2 12-6 4 1 18-3 14 6-11 7Z" fill="#891327"/>` : `
    <path d="M-17-4Q-16-17 3-25Q21-17 22-5Q22 8 3 9Q-16 8-17-4Z" fill="#0a091b" stroke="#ff8843" stroke-width="2"/>
    <path d="M-15 0Q-16-15 3-22L17-13 3-18Q-10-13-15 0Z" fill="#4b1630"/>
    ${[-5, 11].map(x => `<circle cx="${x}" cy="-5" r="11" fill="url(#fire)" opacity=".65"/><ellipse cx="${x}" cy="-5" rx="2.7" ry="5.2" fill="#fff9c4"/>`).join("")}`}
    <path ${outline} d="M-17 2Q-4 10 15 5L14 11Q1 16-16 11Z" fill="#c6202b"/>
    <path d="M-14 6Q-5 12 12 8" stroke="#ff8d45" stroke-width="2" fill="none"/>
    <path ${outline} d="M-10 7Q-20 ${9 + stride}-37 ${3 + stride}L-30 ${10 + stride}-38 ${14 + stride}Q-21 21-10 7" fill="url(#scarlet)"/>
    ${gem(0,10,.51, "#ffcd4f")}
    <g transform="translate(23 ${18 - stride / 2})">
      <circle r="18" fill="url(#fire)"/>
      <path d="M-7-6 0-12 7-6 6 7 0 11-6 7Z" fill="#873d18" stroke="#ffc55b" stroke-width="1.7"/>
      <path d="M-4-4H4V6H-4Z" fill="#fffba4"/><path fill="#fff" d="M-2 5V-3L2-6V4Z"/>
    </g>
  </g>`);
}

const eyes = mirror(`<path d="M2 0Q10 2 15-5Q15 9 5 8Z" fill="#2e0820"/>
  <ellipse cx="9" cy="4" rx="10" ry="9" fill="url(#danger)"/>
  <path d="M5 3L13 0Q12 9 6 6Z" fill="#fff3a9"/>`);

export function moth(frame: number) {
  return icon(80, 72, `${inks}${mirror(`
    <g transform="rotate(${[-19, 10, 35, 10][frame]} 7 0)">
      <path ${outline} fill="url(#enamel)" d="M4-2Q11-25 31-23L28-12 36-14Q34 0 12 4Q30 3 25 16L11 11Z"/>
      <path fill="#b5f3ef" d="M12-4Q19-19 27-19L23-11 30-10 18-7Z"/>
      <path d="M12 0L25-12M13 5L21 11" stroke="#4f5e97" stroke-width="2"/>
    </g>
    <path d="M4-11Q4-22 18-21L11-20 9-9M6 8Q19 9 15 22L11 15 5 16" stroke="#090a1e" stroke-width="3" fill="none"/>`)}
    <path ${outline} fill="url(#coal)" d="M-15 4Q-18-15 0-16Q18-14 15 4L6 16 0 21-5 15Z"/>
    <path fill="#99879c" d="M-11-10Q0-19 11-10L0-12Z"/>
    <path fill="#ffc472" d="M-7 9 0 12 7 9 0 17Z"/>
    <ellipse cy="-2" rx="12" ry="10" fill="url(#danger)"/><ellipse cy="-2" rx="9" ry="6" fill="#ff613f"/>
    <ellipse cy="-2" rx="3.2" ry="5.6" fill="#260c2d"/><circle cx="-4" cy="-4" r="2" fill="#fff5bd"/>`);
}

export function wisp(frame: number) {
  return icon(50, 56, `${inks}<circle r="24" fill="url(#danger)"/>
    <path ${outline} fill="url(#scarlet)" d="M-13 9Q-21-3-7-16L-6-9Q2-13 ${7 + frame * 3}-24L8-11Q22-2 12 11L5 16 1 23-4 16Z"/>
    <path fill="#27112d" d="M-12-3 0 1 12-3 8 10 0 13-8 10Z"/>
    ${eyes}`);
}

export function ram(frame: number) {
  return icon(86, 80, `${inks}
    ${mirror(`<g transform="translate(0 ${frame % 2 ? -3 : 0})">
      <path d="M8 3L28 6 31 20 25 22 24 29H9L4 22Z" ${outline} fill="url(#coal)"/>
      <path d="M9-18Q32-23 34-1L29 10 10 12Z" ${outline} fill="url(#scarlet)"/>
      <path d="M15-16Q28-18 28-10L17-12Z" fill="#ffc585"/>
    </g>`)}
    <g transform="translate(0 ${frame % 2 ? 1.5 : -1})">
    <path ${outline} d="M-23-13Q0-34 23-13L21 8 12 19 0 25-12 19-21 8Z" fill="url(#enamel)"/>
    ${mirror(`<path ${outline} fill="url(#bone)" d="M16-8Q37-14 34-31Q46-10 28 5Q17 9 16-8Z"/>
      <path d="M24-11L30-1M28-14L35-9" stroke="#a4644a" stroke-width="2"/>
      <path fill="#19182a" d="M4-5L20-10 16 6 5 11Z"/>`)}
    <path d="M-15-14L0-28 15-14 4-12 0 9-4-12Z" fill="url(#gilt)" stroke="#432739" stroke-width="2"/>
    ${gem(0,-15,.85,"#ff3938")}${eyes}
    <path ${outline} fill="url(#coal)" d="M-12 20Q-13 9 0 8Q13 9 12 20Q0 26-12 20Z"/>
    ${mirror('<path fill="#ffdec6" d="M7 17Q16 15 16 9Q20 23 8 22Z"/><ellipse cx="4" cy="14" rx="2" ry="3" fill="#e56948"/>')}
    </g>`);
}

export function oracle(frame: number) {
  return icon(80, 88, `${inks}
    <defs>${linear("velvet", ["#c8a5ff","#8c4eb6", "#402655", "#1d1133"])}</defs>
    <g transform="translate(0 ${[0,-2,0,2][frame]})">
    <path ${outline} fill="url(#velvet)" d="M-16 0Q-16 17-27 28L-9 24 0 35 9 24 27 28Q16 16 16 0Z"/>
    <path fill="url(#gilt)" d="M-16 13 0 23 16 13 0 30Z"/>
    <path ${outline} fill="url(#velvet)" d="M-24-5Q-25-24-3-32L9-38 10-31Q27-16 23 4Q5 22-15 12Z"/>
    <path d="M-21 0Q-19-15 1-23Q18-14 20 0Q1 22-21 0Z" fill="url(#coal)" stroke="#e1ac7b" stroke-width="2"/>
    <circle cy="-4" r="17" fill="url(#danger)"/><path fill="#ffcf71" d="M-13-4Q-1-20 13-4Q-1 10-13-4Z"/>
    <ellipse cy="-4" rx="6" ry="7" fill="#e8253a"/><ellipse cy="-4" rx="2" ry="6" fill="#24162e"/>
    <circle cx="-5" cy="-6" r="2" fill="#fff8ba"/>
    ${gem(0,-22,.7,"#ff6d51")}
    ${mirror(`<path d="M13 8Q23-2 29 13L24 20 10 18Z" ${outline} fill="url(#velvet)"/>
      <path fill="#efd184" d="M11 9L14 7 23 17 20 19Z"/>`)}
    <circle cy="15" r="11" fill="url(#danger)"/><g transform="translate(0 15)" fill="#fff0b4">${spark}</g>
    </g>`);
}

const regalia = [
  // Bell keeper: split bronze helm with a pair of suspended bells.
  `${mirror(`<path ${outline} fill="url(#gilt)" d="M23-23Q56-37 50-65Q73-39 43-13L31-5Z"/>
    <path fill="#7a3b26" d="M33-12l-2-10 23-17-13 19Z"/>
    <path d="M48-21v24" stroke="#ffdd96" stroke-width="2.5" stroke-dasharray="3 1"/>
    <path ${outline} fill="url(#gilt)" d="M37 12L42-1 48-5 54-1 58 12 48 17Z"/>`)}
    <path ${outline} fill="url(#gilt)" d="M-34-14L-40-22-31-26Q-24-45-6-45L-11-50 0-64 11-50 6-45Q24-45 31-26L40-22 34-14 0-6Z"/>
    <path fill="#67432d" d="M-29-22Q-14-39 0-40Q14-39 29-22L0-14Z"/>`,
  // Mirror queen: tall prismatic fan and a crescent tiara.
  `${mirror(`<path ${outline} fill="url(#hue)" d="M23-22L42-66 48-47 39-31 69-46 57-17 34-7Z"/>
    <path fill="#ffeeff" d="M29-20L43-58 42-41 36-26 60-38Z"/>
    <path ${outline} fill="url(#enamel)" d="M21-19Q42-15 43-38Q56-5 26-2L35 28 12 9Z"/>
    ${gem(47, 8, .9, "#e9a2ff")}`)}
    <path ${outline} fill="url(#gilt)" d="M-35-49Q0-10 35-49Q30-18 0-11Q-30-18-35-49Z"/>
    ${gem(0,-51,1.8,"#b177ff")}
    <path d="M-16 17Q0 31 16 17L0 47Z" fill="url(#hue)" stroke="#f8c486" stroke-width="3"/>`,
  // Ash king: scorched antlers, split crown and tusks.
  `${mirror(`<path ${outline} fill="url(#scarlet)" d="M21-20L32-52 38-32 52-40 57-69 62-43 76-50 65-26 34-9Z"/>
    <path fill="#ffce64" d="M37-16L57-30 71-44 59-38 57-59 55-34Z"/>
    <path ${outline} fill="url(#bone)" d="M9 18Q32 17 36 0Q40 27 18 32Z"/>`)}
    <path ${outline} fill="url(#gilt)" d="M-31-15L-33-59-16-40 0-78 16-40 33-59 31-15 0-8Z"/>
    <path fill="#a33b21" d="M-24-20L-29-47-14-28 0-62 14-28 29-47 24-20 0-16Z"/>
    ${gem(0,-44,1.1,"#ff493b")}`,
];

export function guardian(floor: number, frame: number) {
  const jewel = ["#81ffed", "#f493ff", "#ffa33a"][floor - 1];
  const sway = [0, -3, 0, 3][frame];
  return icon(180, 180, `${inks}
  <defs>${linear("hue", [jewel, ["#13687d", "#702aab", "#a72d28"][floor - 1], "#190f28"])}
    ${glow("halo", jewel)}</defs>
  <circle r="89" fill="url(#halo)" opacity=".45"/>
  <g fill="none" stroke="${jewel}" opacity=".68" transform="rotate(${frame * 2})">
    <circle cy="-3" r="60" stroke-width="1.4"/><circle cy="-3" r="55" stroke-width="2" stroke-dasharray="2 6"/>
    ${orbit(12, '<path d="M0-73 5-65 0-57-5-65Z"/>')}
  </g>
  <g transform="translate(0 ${sway})">
  <path ${outline} fill="url(#hue)" d="M-38-9Q-50 20-63 53L-38 39-43 65-21 58-14 68 0 79 14 68 21 58 43 65 38 39 63 53Q50 20 38-9Z"/>
  ${mirror(`<path d="M7 51l33-38-10 42-8-22-8 27L0 69Z" fill="#140f24"/>
    <path fill="url(#gilt)" d="M35 30L24 61 31 53 38 63 39 51 53 56Z"/>`)}
  <path ${outline} fill="url(#enamel)" d="M-39-14Q0-62 39-14L30 11 16 30 0 39-16 30-30 11Z"/>
  <path fill="url(#coal)" stroke="#070819" stroke-width="3" d="M-33-13L-23 13 0 28 23 13 33-13 0-9Z"/>
  <g transform="translate(0 -6) scale(1.8 1.55)">${eyes}</g>
  <path fill="url(#gilt)" d="M-22-13L0-21 22-13 6-9 0 16-6-9Z"/>
  <path fill="#ca9860" d="M-14 9L0 18 14 9 10 25 0 33-10 25Z"/>
  <path fill="#1b1125" d="M-8 16V23L-4 27V18ZM8 16V23L4 27V18ZM-2 20v9L0 31 2 29V20Z"/>
  ${regalia[floor - 1]}${gem(0,-21,1.45,jewel)}
  <circle cy="48" r="20" fill="url(#halo)"/>${gem(0,48,1.22,jewel)}
  </g>
  ${mirror(`<g transform="translate(54 ${23 - sway}) rotate(-14)">
    <path ${outline} d="M-20-7Q0-29 19-11L23 4 19 19 5 15-17 23-23 8Z" fill="url(#hue)"/>
    <path ${outline} fill="url(#gilt)" d="M-23-2Q-12-21 0-23L18-12 23 1 0-6Z"/>
    <path ${outline} fill="url(#bone)" d="M-17 7L-12 28-5 11-1 31 5 11 11 26 15 5Z"/>
    ${gem(0,-3,.95,jewel)}
  </g>`)}
  `);
}

/** Composable equipment layers share the actor's pivot. No variants for all
 * 256 item combinations, and no extra moving targets near incoming bullets. */
export const vestments = {
  "thorn-crown": `<path d="M-16-28L-19-45-8-38 0-51 8-38 19-45 16-28Q0-24-16-28Z" ${outline} fill="url(#gilt)"/>
    <path d="M-13-30L-16-39-6-32 0-45 6-32 16-39 13-30Z" fill="#9e301e"/>${gem(0,-35,.67,"#ff4a43")}`,
  "gravecap": `<path d="M-25-14Q-16-33-1-35Q15-33 24-17L14-19 8-24 0-27-9-22Z" fill="#b01829" stroke="#ff9443" stroke-width="1.6"/>
    <g fill="#fff0b3"><ellipse cx="-15" cy="-24" rx="4" ry="3"/><circle cx="9" cy="-27" r="3"/><circle cx="-6" cy="-30" r="2"/></g>`,
  "marrow-serum": `<path d="M-20-9Q-40-14-37-34L-24-25-21-16Z" fill="#66ce9a" stroke="#131223" stroke-width="2"/>
    <path d="M-19-10L-34-30-29-20-34-22-26-16Z" fill="#ffffcb"/>`,
  "north-star": `<g transform="translate(18 -17) rotate(15)">
    <circle r="6" fill="#422138" stroke="#ffaf56" stroke-width="2"/>
    <g fill="#ffe494" transform="scale(1.46)">${spark}</g>
  </g>`,
  "brine-bulb": `${gem(0,10,.78,"#57ffff")}
    <path fill="#7cf9ff" d="M-4 17L0 21 4 17 0 25Z"/>`,
  "cracked-ampoule": `<g transform="translate(23 18)"><circle r="21" fill="url(#fire)" opacity=".76"/>
    <path d="M-6 3Q-12-4-4-10L-4-6 1-18 5-6 9-9Q10-1 5 4L0 8Z" fill="#ff992a"/>
    <path d="M-3 3L0-9 4 0 0 7Z" fill="#ffffbd"/></g>`,
  "mourning-rag": `<path d="M-13 8Q-26 13-40 5L-33 14-40 20Q-23 22-13 8Z" fill="#9e61e2" stroke="#281931" stroke-width="2"/>
    <path d="M-37 9Q-27 15-15 9M-36 17L-30 16" fill="none" stroke="#f4c5ff" stroke-width="2"/>`,
  "twin-moon": `${mirror('<path d="M5 13Q10 19 16 11Q16 22 8 19Z" fill="#c3f2ff" stroke="#2d203d" stroke-width="1.5"/>')}`,
};

export function costume(id: keyof typeof vestments) {
  return icon(96, 112, inks + vestments[id]);
}
