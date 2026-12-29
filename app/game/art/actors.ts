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
  const lift = [0, -3, 0, 3][frame];
  const swing = [1, 0, -1, 0][frame];
  const light = ["#4fffea", "#cf8dff", "#ff571e"][floor - 1];
  const radiance = `<defs>
    ${glow("halo", light)}
    ${linear("hue", ["#fffffc", "#a5eaff", "#bd6fff", "#711ccc", "#32144d"])}
    ${linear("brass", ["#55252a", "#c57439", "#ffe49a", "#b96320", "#70402b", "#efb966", "#72323b"], true)}
    ${linear("silver", ["#8c7ad4", "#fcffff", "#f9f6ff", "#bcd3ff", "#897fd5", "#ffdaff"], true)}
    ${linear("inlay", ["#fffbcb", "#ffbd41", "#8e3214", "#ef7723", "#ffea84"])}
  </defs>`;
  const aura = `<ellipse cy="-2" rx="89" ry="84" fill="url(#halo)" opacity=".6"/>`;
  const coronet = regalia[floor - 1];
  if (floor === 1) {
    // A pair of bells serve as both armour and weapons. The hanging copper
    // clapper moves counter to the keeper's hood, the tolling mallet opposite.
    return icon(180, 180, `${inks}${radiance}
    <defs>
      ${linear("mantle", ["#66ffe4","#0c9b8e","#0a585e","#062f47","#251329"])}
      ${linear("verdigris", ["#d4ffde","#67f6d4","#248781","#0c4956","#0b2232"])}
      ${linear("bronze", ["#ffe4a0","#cf904f","#7e481e","#532934","#1d2434"])}
    </defs>
    ${aura}
    <g transform="rotate(${swing*4})">
      <circle cy="-3" r="60" stroke="#daaa62" stroke-width="3" opacity=".5" fill="none"/>
      ${orbit(12, '<path d="M0-70 4-64 0-59-4-64Z" fill="#55d3be" stroke="#122938" stroke-width="1.6"/>')}
    </g>
    <g transform="translate(0 ${lift})">
      <path ${outline} fill="url(#mantle)" d="M-43-27Q-49 4-72 46L-51 40-55 61-30 51-35 73-15 65 0 80 15 65 35 73 30 51 55 61 51 40 72 46Q49 4 43-27Z"/>
      ${mirror(`<path fill="#132537" d="M10 14L38-3 56 48 33 31 47 53 25 42 29 65 10 56Z"/>
        <path fill="url(#verdigris)" d="M17 11L39 7 52 34 33 23 37 38 25 31 28 61 15 57Z"/>
        <path fill="#c0ffdf" d="M15 36L29 52 17 45 22 60 9 56Z"/>
        <path ${outline} fill="url(#brass)" d="M6 26L20 20 27 40 19 50 17 62 2 70Z"/>`)}
      <path ${outline} fill="url(#bronze)" d="M-36-31Q0-56 36-31L42 7 35 18 24 24 14 47 0 54-14 47-24 24-35 18-42 7Z"/>
      <path ${outline} fill="#0a222f" d="M-32-14L0-18 32-14 28 8 14 19 0 40-14 19-28 8Z"/>
      ${mirror(`<circle cx="15" cy="-1" r="22" fill="url(#luna)"/>
        <path fill="#45ffe2" d="M5-2L27-10Q24 7 11 5Z"/>
        <path fill="#fdffe2" d="M10-2L24-7 17 1 12 2Z"/>
        <path ${outline} fill="url(#brass)" d="M5 13L23 7 35 0 30 15 20 21 14 35 5 30Z"/>
        <path fill="#124349" d="M14 15L26 9 16 22 13 29Z"/>
        <path fill="#62e0c5" d="M6 20L10 25 9 34 6 32Z"/>`)}
      <path ${outline} fill="url(#inlay)" d="M-8-13L0-18 8-13 3 6 0 14-3 6Z"/>
      <g transform="translate(0 -1) scale(1.06 1.04)">${coronet}</g>
      <path fill="url(#brass)" d="M-32-29Q-18-48 0-44Q18-48 32-29L35-24 0-14-35-24Z"/>
      <path fill="#64321c" d="M-36-23Q0-8 36-23L31-17 0-10-31-17Z"/>
      ${mirror(`<path d="M8-41Q25-38 29-28L18-32 22-25 8-28Z" fill="#321c24" opacity=".65"/>
        <path fill="#fdf2a5" d="M13-43Q24-44 34-27L25-34Z"/>
        <path fill="url(#verdigris)" d="M34-24L38-22 32-17 22-16 29-20Z"/>
        <path fill="#0d2430" d="M32-33L23-36 21-30 24-26 17-19 20-26 17-32 22-39Z"/>`)}
      <path ${outline} fill="url(#brass)" fill-rule="evenodd" d="M-8-48A14 14 0 1 1 8-48L6-39H-6ZM-6-59A6 6 0 1 0 6-59A6 6 0 1 0-6-59Z"/>
      ${gem(0,-30,1.22,light)}
      <path ${outline} fill="url(#verdigris)" d="M-9 21L0 29 9 21 13 40 0 58-13 40Z"/>
      <g transform="translate(0 43) rotate(${swing*12})">
        <path stroke="#241425" stroke-width="10" d="M0-3V24"/>
        <path stroke="#ffd578" stroke-width="5" d="M0-3V24"/>
        <circle cy="16" r="12" ${outline} fill="url(#brass)"/>
        <path fill="#ffe690" d="M-8 13Q-6 5 2 8L-4 11-6 16Z"/>
      </g>
    </g>
    <g transform="translate(-57 ${20+lift}) rotate(${-9+swing*6})">
      <path ${outline} fill="url(#verdigris)" d="M-14-15L0-23 17-6 15 8-16 8Z"/>
      <path ${outline} fill="url(#brass)" d="M-5-33H5V32H-5Z"/>
      <path ${outline} fill="url(#bronze)" d="M-20-39L-16-46H16L22-38V-20L16-14H-18L-23-22Z"/>
      <path fill="url(#brass)" d="M-18-40H19V-23L14-18H-14L-18-23Z"/>
      <path d="M-17-42H16L9-37H-14Z" fill="#fff2c0"/>
      <path ${outline} fill="url(#verdigris)" d="M-9-46L0-52 9-46 8-22 0-15-8-22Z"/>
      ${gem(0,-33,.76,light)}
      <path ${outline} fill="url(#brass)" d="M-15-4Q-2-13 11-6L16 5 9 17-8 17-16 8Z"/>
      <path fill="#3d2722" d="M-8-2L-4-3-3 13-7 11ZM1-4L5-4 6 12 2 13Z"/>
      <path fill="#ffda85" d="M-11 0L10-4 8 0-10 3Z"/>
      <path ${outline} fill="url(#verdigris)" d="M-6 24L7 24 6 32 0 38-6 32Z"/>
    </g>
    <g transform="translate(56 ${23-lift}) rotate(${9+swing*7})">
      <ellipse ${outline} cy="21" rx="24" ry="11" fill="#301b23"/>
      <circle ${outline} cy="26" r="8" fill="url(#inlay)"/>
      <path ${outline} fill="url(#brass)" d="M-24 18Q-17 9-17-6Q-17-21 0-22Q17-21 17-6Q17 9 24 18Q0 26-24 18Z"/>
      <path fill="#533329" d="M6-18Q13-15 14-5L19 14 7 15Z"/>
      <path fill="#fff2a3" d="M-6-18L-3-19-6 10-12 12Z"/>
      <path ${outline} fill="url(#verdigris)" d="M-15-16Q0-33 15-16L19-10 0-6-19-10Z"/>
      <path fill="#503524" d="M-20 8Q0 16 20 8L22 13Q0 20-22 13Z"/>
      ${gem(0,-5,.79,light)}
    </g>`);
  }

  if (floor === 2) {
    // Ice-white porcelain and fractured prismatic glass, no copper mask.
    return icon(180, 180, `${inks}${radiance}
    <defs>${linear("glace", ["#fff6ff", "#efdfff", "#baa7f4", "#604495"])}
      ${linear("silk", ["#d2baff","#ae64f4","#783bbc","#4a1d87","#250e4f"])}
      ${linear("ivory", ["#fffefd","#fbeaff","#efbade","#9661b1"])}
      ${linear("prism", ["#fcfdff","#c3dffd","#eeffff","#be77fb","#881bd9","#413287"],true)}
    </defs>${aura}
    <g transform="rotate(${swing*4})">
      <path ${outline} fill="url(#prism)" fill-rule="evenodd" d="M0-77L55-41 63 16 0 65-63 16-55-41ZM0-67L-47-36-53 10 0 51 53 10 47-36Z"/>
      <path d="M0-71L-49-38-57 8M49-38L57 8" stroke="#fff9ff" stroke-width="2" fill="none"/>
    </g>
    ${mirror(`<g transform="rotate(${swing*4} 33 -2)">
      <path ${outline} fill="url(#prism)" d="M26-21L47-65 53-44 72-57 64-24 83-32 70 0 45 26 28 12Z"/>
      <path fill="#613cc0" d="M30-16L47-55 44-22 68-49 50-11 76-26 56 5 42 17Z"/>
      <path fill="#f1ecff" d="M33-12L60-43 50-24ZM45-3L78-28 60-7Z"/>
      <path fill="#89f4ff" d="M61-7L77-25 68-1 46 20Z"/>
    </g>`)}
    <g transform="translate(0 ${lift})">
      <path ${outline} fill="url(#silk)" d="M-24 4Q-27 37-60 52L-46 56-52 66-33 63-30 74-14 67 0 81 14 67 30 74 33 63 52 66 46 56 60 52Q27 37 24 4Z"/>
      ${mirror(`<path fill="#210e48" d="M9 7L22 17 30 38 46 53 30 49 33 57 21 50 20 63 0 74Z"/>
        <path fill="url(#prism)" d="M0 67L16 24 20 43 38 57 22 54 26 66 16 57 0 79Z"/>
        <path ${outline} fill="url(#glace)" d="M15-31Q44-27 37-1Q32 9 48 21L38 22 44 33 30 27 27 45 17 28 3 11Z"/>
        <path fill="#562792" d="M27-22Q26 9 34 15L27 10 30 20 21 12Z"/>`)}
      <path ${outline} fill="url(#silk)" d="M-31 14L-21-3H21L31 14 12 39 21 49 0 69-21 49-12 39Z"/>
      ${mirror(`<path fill="url(#silver)" d="M0 27L23 10 16 25 6 31 14 35 0 46Z"/>
        <path ${outline} fill="url(#silver)" d="M17 11L35 1 38 11 32 9 43 23 19 20Z"/>`)}
      <g transform="translate(0 -10) scale(.88 .9)">${coronet}</g>
      <path ${outline} fill="url(#ivory)" d="M-25-20Q-20-42 0-40Q20-42 25-20L22 3 13 14 0 21-13 14-22 3Z"/>
      <path ${outline} fill="url(#silk)" d="M-30-12Q-29-41 0-42Q29-41 30-12L24 5 17-17 0-24-18-14-22 5Z"/>
      ${mirror(`<path fill="#dfa8ff" d="M5-39Q26-33 26-18L17-30 9-28Z"/>
        <path fill="#702575" d="M1-10L18-18 21-16 6-9Z"/>`)}
      ${mirror(`<path fill="#40215b" d="M2-6L21-14 25-17 21-8 14 1 6 1Z"/>
        <path fill="#8214ac" d="M5-4L17-9 12-2 7-1Z"/>
        <path fill="#fff" d="M7-4L14-7 11-3Z"/>
        <path fill="#9a50cd" d="M11 3L16 2 11 10Z"/>`)}
      <path fill="#a72779" d="M-6 10L-2 8 0 9 2 8 6 10 0 13Z"/>
      <path ${outline} fill="url(#silver)" d="M-28-35Q-15-21 0-24Q15-21 28-35L20-20 8-15 0-10-8-15-20-20Z"/>
      ${gem(0,-25,1.18,"#bf43fe")}
      <path ${outline} fill="url(#prism)" d="M-11 38L0 26 11 38 0 59Z"/>
      <path d="M0 27L0 52 7 38Z" fill="#8639d8"/>
      <path d="M0 34L4 39 0 47-4 39Z" fill="#fff"/>
    </g>
    ${mirror(`<g transform="translate(57 ${24-lift}) rotate(${10+swing*7})">
      <path ${outline} fill="url(#glace)" d="M-24-9L-15 4 6 6 13 18-7 19-19 14-22 18-29 5Z"/>
      <path ${outline} fill="url(#silver)" d="M0-22L15-12 21 7 11 19 5 16 2 30-4 33-8 16-15 14-19-4-13-15Z"/>
      <path ${outline} fill="url(#hue)" d="M0-16L12-7 13 5 6 13-7 13-13 4-11-9Z"/>
      <path d="M-10 1L4-12 10-7-6 9-10 7ZM0 11L12-2 11 4 5 11Z" fill="#ceefff"/>
      <g fill="#fff" transform="translate(4 -5) scale(.76)">${spark}</g>
      ${gem(-2,19,.64,"#cb5cff")}
    </g>`)}`);
  }

  // A split, flame-lit crown and a massive axe leave a different negative
  // space on each side of the ash king. The iron jaw frames the beard.
  return icon(180, 180, `${inks}${radiance}
  <defs>
    ${linear("coalsteel", ["#a597ae","#645668","#332136","#201322","#532631"])}
    ${linear("burn", ["#fffab8","#ffd349","#ff6a12","#db1e13","#621928"])}
    ${linear("fur", ["#ffe0a8","#e98538","#b1431c","#611a23","#2b1026"])}
  </defs>${aura}
  <g transform="translate(0 ${lift})">
    <path ${outline} fill="url(#scarlet)" d="M-29-21Q-53-12-45 24L-67 42-48 42-52 62-35 53-37 68-9 58 0 76 13 68 43 74 37 57 60 64 51 45 72 50 51 26Q59-28 29-21Z"/>
    ${mirror(`<path fill="#43132c" d="M12 0L44 10 45 30 56 41 40 37 47 53 25 46 32 61 8 56Z"/>
      <path fill="url(#burn)" d="M21 54L38 64 33 51 49 57 45 44 53 47 58 61 40 55 44 71Z"/>
      <path ${outline} fill="url(#coalsteel)" d="M22-10L49-26 56-16 64-20 72-2 63 6 56 13 57 27 31 34 20 20Z"/>
      <path fill="url(#burn)" d="M32-8L49-21 55-11 64-17 63-6 40-3Z"/>
      <path fill="url(#brass)" d="M36 0L67-4 58 4 44 8Z"/>`)}
    <path ${outline} fill="url(#fur)" d="M-35-13L-44 10-36 7-42 28-28 22-29 41-17 38-11 62 0 76 11 62 17 38 29 41 28 22 42 28 36 7 44 10 35-13Z"/>
    <path ${outline} fill="#231426" d="M-32-18H32L28 9 13 24 0 31-13 24-28 9Z"/>
    ${mirror(`<path fill="#57202c" d="M1 30L34 6 30 16 21 21 23 24 15 32 20 30 11 45 12 38 0 52Z"/>
      <path fill="#ff9b32" d="M8 23L25 9 21 20 10 30ZM12 45L8 63 1 69 7 49Z"/>
      <path fill="#ed4822" d="M29 20L20 33 27 30 29 37 30 24Z"/>`)}
    <g transform="translate(0 3) scale(.95)">${coronet}</g>
    ${mirror(`<ellipse cx="15" cy="0" rx="18" ry="15" fill="url(#fire)"/>
      <path fill="#ff9428" d="M5-4L25-8 20 4 11 5Z"/>
      <path fill="#fffebd" d="M7-3L23-5 16 2 11 1Z"/>
      <path fill="url(#inlay)" d="M30-49L27-17 15-11 3-9 9-14 22-20Z"/>
      <path fill="#701d16" d="M8-26L13-43 20-36 15-37Z"/>
      <path fill="url(#burn)" d="M3 8L10 9 21 3 19 10 6 18Z"/>`)}
    <path ${outline} fill="url(#inlay)" d="M-6-8L0-14 6-8 3 7 0 10-3 7Z"/>
    <path ${outline} fill="url(#coalsteel)" d="M-21 20L-6 14 0 18 6 14 21 20 8 22 0 36-8 22Z"/>
    <path fill="#ea4816" d="M-6 21L0 25 6 21 0 32Z"/>
    <path ${outline} fill="url(#brass)" d="M-13 45L0 51 13 45 10 56 0 62-10 56Z"/>
    ${gem(0,49,.66,"#ff4422")}
  </g>
  <g transform="translate(-56 ${14+swing*6}) rotate(${-6+lift})">
    <path ${outline} fill="url(#brass)" d="M-6-32H6V48L0 54-6 48Z"/>
    <path ${outline} fill="url(#coalsteel)" d="M-21-50Q-9-39 12-40L22-31 17-16 2-15Q-14-14-22-4Q-30-24-21-50Z"/>
    <path fill="url(#burn)" d="M-21-45L-13-37-17-24-11-25-14-14-22-10Q-27-28-21-45Z"/>
    <path fill="#866674" d="M-10-36L12-37 18-31 8-30-6-29Z"/>
    <path ${outline} fill="url(#inlay)" d="M-7-39L0-47 8-39 6-16 0-11-7-17Z"/>
    ${gem(0,-30,.78,"#e33316")}
    <path ${outline} fill="url(#brass)" d="M-13 4L8 1 22 6 18 21 4 25-14 21-17 13Z"/>
    <path fill="#461923" d="M-9 7L-6 7-6 19-9 18ZM-2 6L2 6 2 21-2 20ZM6 5L10 5 10 18 6 21Z"/>
    <path fill="#ffd881" d="M-10 5L11 3 8 8-12 9Z"/>
  </g>
  <g transform="translate(53 ${27-swing*5}) rotate(${lift*2})">
    <path ${outline} fill="url(#coalsteel)" d="M-25 1L-17-14 0-20 21-13 25 6 16 17 4 25-13 21Z"/>
    <path fill="url(#inlay)" d="M-17-11L1-17 18-11 20-4 0-7-18-3Z"/>
    <path ${outline} fill="url(#brass)" d="M-19 1L-7-2 1-5 17 0 19 13 11 22-10 22-19 14Z"/>
    <path fill="#592329" d="M-10 3L-6 2-7 20-10 18ZM2 2L7 3 6 18 2 20Z"/>
    <path fill="#ffe588" d="M-16 3L1-1 14 3 10 6-12 8Z"/>
    <path ${outline} fill="url(#burn)" d="M-18-12Q-27-23-17-34L-14-25-7-29-11-42 0-52 5-36 12-42 12-30 18-35Q24-14 10-13L0-9Z"/>
    <path fill="#fff99a" d="M-7-15L-13-25-5-21 0-36 4-25 12-31 8-18 0-14Z"/>
  </g>`);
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
