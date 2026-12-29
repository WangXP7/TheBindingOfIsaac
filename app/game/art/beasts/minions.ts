import { enamel, gem, glow, gold, icon, linear, mirror, outline, repeat, spark, type Illustration } from "../vector";

const jet = linear("jet", ["#545571", "#252139", "#100d21"]);

export function warden(frame: number): Illustration {
  const gait = [0, 1, 0, -1][frame];
  const lean = [3, 0, -3, 0][frame];
  const bob = [1, -1, 1, -1][frame];
  return icon(88, 88, `<defs>${gold}${jet}${enamel}
      ${linear("metal", ["#ffefbc","#dda764","#9e5933","#512337","#cc8141"])}
      ${linear("crest", ["#ff9663","#da2c34","#80112f"])}
      ${glow("eye","#20eaff")}
    </defs>
    ${[-1,1].map(d => `<g transform="translate(${d*10} ${gait*d*3}) scale(${d} 1)">
      <path ${outline} fill="url(#jet)" d="M-8 8H9L8 27 14 32 13 36H-5L-8 32Z"/>
      <path fill="url(#metal)" d="M-5 17L8 19 6 27-3 28ZM-4 33L4 29 10 33Z"/>
    </g>`).join("")}
    <g transform="translate(0 ${bob}) rotate(${lean})">
      <path ${outline} fill="url(#jet)" d="M-19-1L0-8 17-4 22 13 15 24H-16L-21 10Z"/>
      ${mirror(`<path ${outline} fill="url(#metal)" d="M12-5L21-8 29 0 28 10 16 8 10 1Z"/>
      <path fill="#ffe29a" d="M14-4L21-6 26-1 21-3 16-1Z"/>
      <path fill="#543542" d="M17 3L26 3V7L18 6Z"/>`)}
      <path ${outline} fill="url(#crest)" d="M-3-17Q-1-30-14-30L-11-27-30 ${-26+gait*3}Q-25-40-11-40Q5-40 6-18Z"/>
      <path fill="#ffca82" d="M-26 ${-30+gait*2}Q-18-42-6-37L-16-35-12-34Z"/>
      <path ${outline} fill="url(#metal)" d="M-19-10Q-18-26 0-28Q17-27 19-10L18 1 11 8H-11L-18-2Z"/>
      <path fill="url(#gilt)" d="M-17-12Q-16-21-5-25L-9-19ZM3-26Q14-23 17-12L8-19Z"/>
      <path fill="#070a1c" d="M-18-15L0-10 18-15 14-1 0 6-14 0Z"/>
      ${mirror(`<ellipse cx="9" cy="-7" rx="10" ry="8" fill="url(#eye)"/>
        <path fill="#e8fffd" d="M4-8L14-11 11-6 5-5Z"/>
        <path fill="#b68141" d="M16-3L18-8 17 2 8 7Z"/>`)}
      <path ${outline} fill="url(#gilt)" d="M-4-27L0-33 4-27 2-10 0-2-3-11Z"/>
      <g transform="translate(29 ${gait*4}) rotate(${7-lean})">
        <path d="M0-14V32" stroke="#170d22" stroke-width="6"/><path d="M0-14V31" stroke="#e79c4a" stroke-width="2"/>
        <path ${outline} fill="url(#gilt)" d="M0-33L8-17 4-9H-4L-8-17Z"/>
        <path fill="#13344c" d="M0-29L4-16 0-12-4-16Z"/>${gem(0,-19,.51)}
        <path ${outline} fill="url(#metal)" d="M-8 6L1 3 6 8 4 15-6 17-10 12Z"/>
        <path d="M-5 9L4 7M-5 13L4 11" stroke="#ffe1a6" stroke-width="1.8"/>
      </g>
      <g transform="translate(-7 ${gait*-2}) rotate(-6)">
        <path ${outline} fill="url(#metal)" d="M0-5L23 2 19 21 0 36-19 21-23 2Z"/>
        <path fill="#351830" d="M0 0L18 5 15 19 0 31-15 19-18 5Z"/>
        <path fill="url(#enamel)" d="M0 2L16 6 12 18 0 27-12 18-16 6Z"/>
        <path d="M0-3L21 3 0 0-21 3Z" fill="#fff3b2"/>
        ${mirror(`<path fill="url(#gilt)" d="M2 24L4 11 14 8 12 12 8 14 11 15Z"/>
          <circle cx="16" cy="19" r="1.4" fill="#ffea9a"/>`)}
        <circle cy="13" r="12" fill="url(#eye)"/>${gem(0,13,.95)}
      </g>
    </g>`);
}


export function witch(frame: number): Illustration {
  const x = [0, 4, 0, -4][frame];
  const y = [-2, 0, 2, 0][frame];
  return icon(96, 92, `<defs>${gold}${jet}
    ${linear("spell", ["#e0bbff","#9963de","#4c216f","#220e49"])}
    ${linear("mist", ["#47145d","#a356d7","#e4a1ff"])}
    ${glow("ray", "#f97dff")}
  </defs>
  <g transform="translate(-4 ${y})">
    <path ${outline} fill="url(#mist)" d="M-13-1Q-24 15-35 25Q-21 26-16 21Q-21 34 ${-32+x} 36Q-11 40-4 29Q-5 36 ${x} 41L13 24Q18 32 ${25+x} 30L13 12 10-2Z"/>
    <path fill="#2b1643" d="M-13 1L-24 20-10 16Q-13 28 ${-20+x} 32L-2 23 1 34 10 19 17 23 11 2Z"/>
    <path ${outline} fill="url(#spell)" d="M-15-3L12-4 9 9 17 20 5 18-1 26-6 17-17 18-12 10Z"/>
    <path fill="url(#gilt)" d="M-11 6L0 14 11 6 9 13 0 18-9 13Z"/>
    <path ${outline} fill="url(#spell)" d="M-9-3Q-31-7-30 9L-34 17-19 13-10 7Z"/>
    <path fill="#fbacfd" d="M-16-3Q-29 2-28 10L-23 4Z"/>
    <path ${outline} fill="url(#jet)" d="M-16-16Q-20 7-7 8L10 9Q18 1 16-17Z"/>
    ${mirror(`<ellipse cx="8" cy="-2" rx="10" ry="8" fill="url(#ray)"/>
      <path fill="#fffdd5" d="M3-4L13-7Q13 1 6 1Z"/>
      <path ${outline} fill="url(#mist)" d="M13-13L20-13Q24-6 18 1L22 8 10 3Q16-1 13-13Z"/>`)}
    <path ${outline} fill="url(#spell)" d="M-16-17Q-10-39 4-38L21-34 7-29 18-17 29-10Q11-4-12-8L-33-6Z"/>
    <path fill="#cdc0ff" d="M-15-19Q-8-36 4-36L12-34 4-33Q-6-32-15-19"/>
    <path fill="url(#gilt)" d="M-14-19L3-16 14-21 17-16 6-10-7-14-20-13Z"/>
    <path fill="#43235f" d="M-20-10L-9-13 11-10 21-13 24-11 13-8-8-10Z"/>
    <path fill="#fff1b5" d="M-3-17A8 8 0 1 0 9-25A6 6 0 1 1-3-17Z"/>
    ${gem(0,8,.65,"#f88bff")}
    <g transform="translate(34 ${-y}) rotate(7)">
       <path d="M0 31V-18" stroke="#240d27" stroke-width="6"/><path d="M0 30V-16" stroke="#e0a25e" stroke-width="2.4"/>
       <path ${outline} fill="url(#gilt)" d="M-7-29A13 13 0 1 0 10-25Q12-10 1-11Q-12-11-7-29Z"/>
       <circle cy="-20" r="14" fill="url(#ray)"/>
       <g transform="translate(0 -20) scale(${1+x*.05})" fill="#fffcde">${spark}</g>
       <path ${outline} fill="url(#spell)" d="M-23 1Q-21 15-6 16L5 11 2 4-6 6Z"/>
       ${gem(-4,9,.55,"#ed73ff")}
    </g>
  </g>
  ${repeat(3,i=>`<g fill="#ffe8e4" transform="translate(${-33-i*3} ${16-i*21+x}) scale(.45)">${spark}</g>`)}`);
}


export function spider(frame: number): Illustration {
  const scuttle = [0,1,0,-1][frame];
  const lift = frame%2 ? 1 : -1;
  const pulse = [1.12,1,.91,1][frame];
  return icon(96,88,`<defs>${jet}
    ${linear("jade",["#c8ff8b","#7cee47","#139a59","#093342"])}
    ${linear("chitin",["#68baa2","#1f5c63","#162240","#20253d"])}
    ${glow("venom","#68ff79")}</defs>
    ${[-1,1].map(d=>`<g transform="scale(${d} 1)">
      ${repeat(4,i=>`<g transform="rotate(${[-48,-13,24,60][i]+d*scuttle*(i%2?4:-4)} 10 0) translate(10)">
        <path ${outline} fill="url(#chitin)" d="M-5-4L19-13Q27-13 29-6L33 7 28 14 25 2 20-4 0 6Z"/>
        <path fill="#72f9a2" d="M1-4L17-10 14-6Z"/>
        <path fill="#90d5a3" d="M19-10Q26-12 27-6L30 2 25-5Z"/>
        <path fill="#8ff57a" d="M27 3L31 4 28 10Z"/>
      </g>`)}
    </g>`).join("")}
    <g transform="translate(0 ${lift})">
      <g transform="scale(${pulse})">
      <path ${outline} fill="url(#jade)" d="M-15 2L-20-14-15-23-9-22 0-33 12-25 17-26 21-15 14 4Z"/>
      <path fill="#0a424e" d="M-17-10L-12-17-9-8-4-12-14-21-7-19 0-30 7-19 14-21 4-12 9-8 12-17 17-10 11 5H-10Z"/>
      <circle cy="-16" r="21" fill="url(#venom)" opacity=".66"/>
      <path fill="#93ff51" d="M-6-17L0-27 6-17 0-11Z"/>
      <path fill="#f0ffd0" d="M0-26L-3-17 0-14 2-17ZM-16-21L-13-14-17-16ZM14-21L17-16 12-15Z"/>
      </g>
      <path ${outline} fill="url(#chitin)" d="M-20 4L-13-7 0-10 14-7 20 4 18 16 8 22H-8L-18 16Z"/>
      <path fill="#0c1023" d="M-18 0Q0 13 18 0L14 16 0 20-15 16Z"/>
      ${mirror(`<circle cx="5" cy="-3" r="2.6" fill="#d6ff68"/><circle cx="12" cy="-3" r="1.8" fill="#b0f458"/>
        <circle cx="9" cy="9" r="12" fill="url(#venom)"/>
        <path fill="#ccff57" d="M2 5Q9 6 15 3Q14 15 6 13Z"/>
        <ellipse cx="9" cy="9" rx="1.6" ry="3.8" fill="#0d1727"/>
        <circle cx="7" cy="7" r="1.4" fill="#fff"/>
        <g transform="rotate(${lift*7} 11 18)">
          <path ${outline} fill="url(#jade)" d="M7 16L14 15Q19 28 4 31Q10 23 7 16Z"/>
          <path fill="#f9ffd9" d="M9 17L11 24 13 18Z"/>
        </g>`)}
    </g>`);
}


export function drake(frame: number): Illustration {
  const float = [0,-3,0,3][frame];
  const twist = [-1,0,1,0][frame];
  return icon(106,90,`<defs>${gold}${jet}
    ${linear("horn",["#fff5ca","#ffa340","#9e3030"])}
    ${linear("flame",["#ff9863","#ed3e24","#a51232","#531237"])}
    ${glow("smoke","#ff5c28")}</defs>
    <g transform="translate(0 ${float})">
      ${mirror(`<g transform="rotate(${twist*19-5} 10 -2)">
        <path ${outline} fill="url(#flame)" d="M8-4Q22-23 37-15L36-10Q45-7 47 13Q40 5 34 7L32 16Q24 9 17 13L9 7Z"/>
        <path fill="#4e1533" d="M19-4Q26-10 32-10L39-4 43 6 34 2 31 8 23 6Z"/>
        <path fill="#ff9f44" d="M13-4L23-13 35-14 29-11 33 1 26-7 23 6 21-5Z"/>
        <path fill="#ffcd88" d="M17-6Q24-16 33-13L25-11Z"/>
      </g>`)}
      <path ${outline} fill="url(#flame)" d="M-13 4Q-13 25 6 23Q20 23 26 ${25+twist*3}L16 ${29+twist*3}Q-11 38-19 19Z"/>
      <path fill="#ffa13e" d="M-17 14Q-10 28 6 27Q-13 33-17 14Z"/>
      <path ${outline} fill="url(#horn)" d="M${24+twist} 28Q18 26 24 16L26 21 33 15 33 22 39 22Q32 33 ${24+twist} 28Z"/>
      <path ${outline} fill="url(#flame)" d="M-15 7Q-20 20 0 24Q19 19 14 6Z"/>
      ${mirror(`<path ${outline} fill="url(#horn)" d="M5 18L13 12 21 21 17 20 16 24 11 21 8 24Z"/>
        <path ${outline} fill="url(#horn)" d="M10-14Q21-17 23-29Q30-15 17-6Z"/>`)}
      <path ${outline} fill="url(#flame)" d="M-20-12L-13-16-15-24-5-22 0-32 6-21 15-25 13-16 20-11 17 7 9 15H-9L-18 7Z"/>
      <path fill="#ffc55c" d="M-10-16L-13-22-4-18 0-28 4-18 12-21 10-17 0-11Z"/>
      ${mirror(`<path fill="#2b0c23" d="M2-3L18-11 15 3 8 7 4 4Z"/>
        <circle cx="9" cy="0" r="12" fill="url(#smoke)"/>
        <path fill="#ffe32d" d="M4-1L16-7Q15 4 7 3Z"/>
        <path fill="#3b0f2e" d="M9-3L11-4 11 0 10 2Z"/>
        <circle cx="8" cy="-2" r="1.2" fill="#fffbce"/>
        <path fill="#ffeac1" d="M9 11L13 8 12 17Z"/>`)}
      <path ${outline} fill="url(#horn)" d="M-10 4Q0-1 10 4L9 11 0 14-9 11Z"/>
      ${mirror('<path fill="#390d23" d="M2 6L7 4 5 9 2 9Z"/>')}
      <path fill="url(#gilt)" d="M0-18L4-10 0-3-4-10Z"/>
    </g>`);
}
