import type { Item } from "../content";
import { enamel, gem, glow, gold, icon, linear, mirror, orbit, outline, spark } from "./vector";

const drawings: Record<string, string> = {
  "brine-bulb": `
    <path ${outline} fill="url(#hue)" d="M0-27C-3-15-19-7-18 7A18 18 0 0 0 18 7C19-7 4-15 0-27Z"/>
    <path fill="#fcfff7" d="M-12 9q-5-10 11-23-5 12-6 20Z"/>
    <path fill="#63feff" d="M-10 13Q0 23 11 6Q10 21-5 18Z"/>
    ${gem(4, 4, .6)}
    ${mirror('<path fill="url(#gilt)" d="M0 23q-24-1-24-22l9 13-2-7 10 12 7 2Z"/>')}`,
  "gravecap": `
    <path ${outline} d="M-8-2Q-5 9-14 20Q-4 29 15 21Q6 12 8-2Z" fill="url(#gilt)"/>
    <path ${outline} d="M-26 5Q-29-7-13-19Q4-31 17-16Q37 4 19 9Q-15 15-26 5Z" fill="#802247"/>
    <path d="M-26 4Q-26-11-11-20Q7-29 20-11L26 2Q10-7-26 4Z" fill="url(#hue)" stroke="#330f26" stroke-width="2"/>
    <path d="M-20-4Q-16-19 3-21Q-9-18-12-7Z" fill="#ffefbe"/>
    <path fill="#fff9cd" d="M6-16Q14-14 16-7Q6-4 6-16M-8-8q5-9 7 0Z"/>
    ${gem(0, 12, .6,"#ff6063")}`,
  "thorn-crown": `
    <path ${outline} fill="url(#gilt)" d="M-19 19-27-14-10 1 0-24 10 1 27-14 19 19Q0 24-19 19Z"/>
    <path fill="#b95723" d="M-17 12-21-4-9 6 0-16 9 6 21-4 17 12Z"/>
    <path fill="#fff0bf" d="M-19 13Q0 17 19 13L17 16Q0 20-17 16Z"/>
    ${gem(0,4,1,"#ff475b")}${gem(-14,6,.4)}${gem(14,6,.4)}`,
  "cracked-ampoule": `
    <path ${outline} d="M-7-14H7L10-5Q23 2 17 16L10 24H-10L-17 16Q-23 2-10-5Z" fill="#8dc8cd"/>
    <path d="M-14 5Q-9 9 2 5L15 2Q20 21 0 21Q-16 21-14 5" fill="url(#hue)"/>
    <rect ${outline} x="-7" y="-26" width="14" height="12" rx="2" fill="#ba5d2a"/>
    <rect x="-11" y="-19" width="22" height="8" rx="3" fill="url(#gilt)" stroke="#402132" stroke-width="2"/>
    <path d="M-10-3-2 6-7 12 0 17M12 0l-5 9" stroke="#fff9d6" fill="none" stroke-width="3"/>
    <g fill="#ffdf8a" transform="translate(17 -13)">${spark}</g>`,
  "marrow-serum": `
    <path ${outline} d="M-21 25-11 11Q-22-11 9-22L25-25 19-5 9 0 17-1 10 7Q-4 11-8 15L-16 27Z" fill="url(#hue)"/>
    <path d="M-19 23 20-21 3 2-11 16Z" fill="#ffefad"/>
    <path d="M-10 7Q-15-14 12-19L-2-13-2-6Z" fill="#d0ffde"/>
    ${gem(-10, 15, .65, "#24c684")}`,
  "mourning-rag": `
    <path ${outline} fill="url(#hue)" d="M-21-10C-11-28 8-30 22-7L13 1Q4 11 25 15L14 22Q-6 19-6 6L-14 23-26 20Q-13 0-21-10Z"/>
    <path d="M-16-10Q-5-25 16-7Q-5-1-16-10" fill="#331f53"/>
    <path d="M-19-8Q1 6 19-6M-21 15l10 4M6 12l14 6" fill="none" stroke="#ffdea4" stroke-width="3"/>
    ${gem(0,0,.82,"#c270ff")}`,
  "twin-moon": `${mirror(`
    <path ${outline} d="M-2-23C-36-22-31 24-2 22Q-25-1-2-23Z" fill="url(#hue)"/>
    <path d="M-9-19Q-30 1-9 19Q-36-1-9-19" fill="#e2ffff"/>`)}
    ${gem(0,0,1,"#6aa6ff")}`,
  "north-star": `
    <circle r="19" fill="#192645" stroke="#f0b34b" stroke-width="3"/>
    ${orbit(4, '<path fill="url(#gilt)" stroke="#53252b" d="M-7-6 0-29 7-6 0 2Z"/><path d="M0-25V-4L5-6Z" fill="#ffffd8"/>')}
    ${gem(0,0,.9)}`,
};

export function relic(item: Item) {
  return icon(64, 64, `<defs>${gold}${enamel}${glow("aura", item.color)}
    ${linear("hue", ["#fffcd4", item.color, item.color, "#451b4e"])}
    </defs><circle r="32" fill="url(#aura)" opacity=".58"/>${drawings[item.id]}`);
}
