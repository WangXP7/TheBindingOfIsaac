import { glow, linear, spark } from "../vector";

export type HeroId = "ember" | "frost" | "storm" | "bloom";

// A luminous edge, local colour, terminator and reflected light for each material.
export const paint = {
  ember: {
    cloth: ["#ffba63", "#ff5534", "#bc172d", "#66102b", "#330f27"],
    hair: ["#ffda80", "#fc863f", "#bb3532", "#641832", "#31142e"],
    metal: ["#fffbce", "#ffcb69", "#b35c21", "#682f27", "#f8ac52"],
    steel: ["#ffe0ba", "#b58579", "#573858", "#29213b", "#141327"],
    skin: ["#fff2cd", "#ffce9e", "#ed8b6e", "#95374c"],
    light: "#fff699", glow: "#ff9b2d", eye: "#ff8521",
  },
  frost: {
    cloth: ["#c6ffff", "#43e7f6", "#2589cd", "#1a427b", "#152044"],
    hair: ["#ffffff", "#d8f7ff", "#88c6ea", "#4565a1", "#282856"],
    metal: ["#ffffee", "#c4fcff", "#57b5de", "#465390", "#a5f7ff"],
    steel: ["#d7fbff", "#7ca4d7", "#344889", "#1a2c62", "#0b192d"],
    skin: ["#fff6ed", "#ffdcce", "#dc9dad", "#854c75"],
    light: "#baffff", glow: "#39eeff", eye: "#10cbea",
  },
  storm: {
    cloth: ["#f9caff", "#ad66ff", "#702dba", "#411683", "#210f3c"],
    hair: ["#ddd3ff", "#a292c9", "#574574", "#321f53", "#160e29"],
    metal: ["#fffdcd", "#ffdf85", "#c07e3d", "#87394b", "#ffc661"],
    steel: ["#d8caff", "#8e87e3", "#423784", "#251c56", "#0e0e28"],
    skin: ["#ffd4a4", "#e7a37f", "#ae5c5d", "#723051"],
    light: "#fce2ff", glow: "#c474ff", eye: "#bd73ff",
  },
  bloom: {
    cloth: ["#e5ff99", "#73e998", "#0ba385", "#08705b", "#073642"],
    hair: ["#fff5a0", "#bbf391", "#3abb95", "#1d7977", "#143155"],
    metal: ["#fffed2", "#ffe893", "#c77f33", "#855420", "#ffcd74"],
    steel: ["#e0ffd9", "#6cc3aa", "#296a71", "#1e3753", "#0d2039"],
    skin: ["#fff2c0", "#ffca96", "#dc7e65", "#a34358"],
    light: "#deffae", glow: "#50ffc3", eye: "#08bd84",
  },
};

export type Colors = typeof paint[HeroId];
export const ink = "#100e24";
export const silk = "url(#silk)", hair = "url(#hair)", gilt = "url(#gold)";
export const plate = "url(#steel)", skin = "url(#skin)", halo = "url(#glow)";

export function inks(c: Colors) {
  return `<defs>
    ${linear("silk", c.cloth)}${linear("hair", c.hair)}
    ${linear("gold", c.metal)}${linear("steel", c.steel)}
    ${linear("skin", c.skin)}${glow("glow", c.glow)}
    ${linear("iris", [ink, c.cloth[3], c.eye, c.light])}
  </defs>`;
}

export const g = (transform: string, content: string) =>
  `<g transform="${transform}">${content}</g>`;
export const p = (d: string, fill: string, stroke?: string, width = 2) =>
  `<path d="${d}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${width}"` : ""}/>`;
export const l = (d: string, stroke: string, width = 1) => p(d, "none", stroke, width);
export const oval = (x: number, y: number, rx: number, ry: number, fill: string, alpha = 1) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" opacity="${alpha}"/>`;
export const star = (x: number, y: number, scale: number, color = "#fffcea") =>
  `<g transform="translate(${x} ${y}) scale(${scale})" fill="${color}">${spark}</g>`;
