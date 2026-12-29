import { gem, glow, gold, icon, linear, mirror, orbit, repeat, spark } from "./vector";

function dawn() {
  const spire = (x: number, y: number, scale: number) => `
    <g transform="translate(${x} ${y}) scale(${scale})">
      <path d="M0-34-3-16-9-3-6-4V54H6V-4L9-3 3-16Z" fill="#101b32"/>
      <path d="M0-29 -3-12 -8-4 -2-8 Z" fill="#388096"/>
      <path d="M-4-3-2-5 4-4V-3ZM-4 4-2 2V12H-4ZM1 4 3 2V12H1Z" fill="#ffe9a0"/>
      <path d="M0-31V-40" stroke="#dba25e"/>
      <path d="M0-39Q6-42 12-38Q7-39 0-36Z" fill="#d74c35"/>
    </g>`;
  return `
    <ellipse rx="137" ry="86" fill="url(#aura)"/>
    <g transform="translate(0 -3)">
      <g fill="#fff0af" opacity=".49">${orbit(28,'<path d="M0-60-1.4-31H1Z"/>')}</g>
      <circle r="34" fill="url(#disc)" stroke="#fff9da" stroke-width="1.4"/>
      <circle r="38" fill="none" stroke="#ffd982" stroke-width=".7"/>
    </g>
    <clipPath id="bounds"><path d="M-164 32V-56H164V32Z"/></clipPath>
    <g clip-path="url(#bounds)">
      ${mirror(`<path d="M0 30L15 17 24 24 45 5 54 17 69 2 96 22 133 30Z" fill="#41758b"/>
        <path d="M46 6L28 26 48 17 54 18ZM68 3L57 18 68 12 78 14Z" fill="#a3e4d7"/>
        <path d="M0 36V26L23 14 36 20 64 13 79 23 123 18 149 32Z" fill="#182a43"/>
        <path d="M12 28Q47 20 80 31H16Z" fill="#0f182b"/>
        ${spire(15, 2, .7)}${spire(27, 12, .47)}${spire(38, 15, .3)}
        <path d="M6 34V14H21V20H32V32Z" fill="#101b32"/>
        <path d="M6 14H21V20H32" stroke="#e9b464" fill="none"/>
        <path d="M12 17H14V25H12ZM17 17H19V25H17Z" fill="#ffc759"/>`)}
      ${spire(0,-7,1)}
      <path fill="#0c1729" stroke="#ffcc66" d="M-11 32V9L0 1 11 9V32"/>
      <path fill="#ffedb2" d="M-4 32V21Q-4 17 0 15Q4 17 4 21V32Z"/>
      ${gem(0,10,.42)}
    </g>
    <g fill="url(#gilt)">
      <path d="M-160 32Q0 29 160 32L0 33Z"/>
      ${repeat(6, i=>`<path d="M-${38-i*6} ${35+i*3}l${53-i*8} -1 12 1 -19 1Z" opacity="${1-i*.12}"/>`)}
    </g>`;
}

function dusk() {
  return `
    <ellipse rx="124" ry="70" fill="url(#aura)" opacity=".56"/>
    <g transform="translate(0 4)">
      <circle r="39" fill="none" stroke="#f6ad73" opacity=".35"/>
      <path d="M-36 19A42 42 0 0 1 36-19A43 43 0 0 0-36 19" fill="#fbc578"/>
      ${mirror(`<path d="M25 30Q67 22 90-9Q69 28 25 34" fill="#b58966"/>
        <path d="M33 30Q38 14 54 6Q50 23 33 30M53 23Q53 4 71-7Q69 15 53 23M70 12Q75-8 98-15Q88 5 70 12M65 19Q88 8 105 15Q83 25 65 19M44 28Q57 21 78 30Q62 34 44 28" fill="url(#leaf)"/>`)}
      <path d="M-138 32H138L0 34Z" fill="#edb065"/>
      <g transform="rotate(-23 0 20)" stroke-linejoin="round">
        <circle cy="-26" r="8" stroke="url(#gilt)" stroke-width="3" fill="none"/>
        <path d="M-19-10-5-22H5L19-10V-6H15L12 20 17 25V28H-17V25L-12 20-15-6H-19Z" fill="#22182a" stroke="url(#gilt)" stroke-width="2"/>
        <path d="M-12-6H12L9 19H-9Z" fill="url(#disc)"/>
        <path d="M-7-6-2 2-6 7 1 9 5 19M-2 2 2 1 6-6" fill="none" stroke="#0f1223"/>
        <path d="M-18-8H18M-12 21H12M-5-15H5" stroke="#ffe19b" stroke-width="2"/>
        <circle cy="13" r="14" fill="url(#aura)"/>
        <path d="M-6 16Q0 12 6 16Q0 19-6 16" fill="#ff9461"/>
      </g>
      <path d="M8-19C35-32-10-35 22-54C3-34 41-32 8-19" fill="#f3d4be" opacity=".48"/>
    </g>`;
}

export function epilogue(won: boolean) {
  return icon(360,112,`<defs>${gold}${glow("aura", won ? "#65fff4" : "#ff633b")}
    ${linear("disc", won ? ["#ffffe8","#ffbf56","#e96c26"] : ["#69334a","#442133","#110d1e"])}
    ${linear("leaf",["#f7b875","#973545","#382439"])}</defs>
    ${won ? dawn() : dusk()}
    <g fill="url(#gilt)">${mirror(`<g transform="translate(122 -4) scale(.72)">${spark}</g>
      <g transform="translate(104 -19) scale(.4)">${spark}</g>
      <g transform="translate(61 -32) scale(.57)">${spark}</g>
      <path d="M130-4H176L148-3Z"/>`)}
    </g>`);
}
