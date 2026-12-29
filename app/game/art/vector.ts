/** All coordinates are in game units; only the raster cache knows pixel density. */
export interface Illustration {
  width: number;
  height: number;
  body: string;
}

export const repeat = (count: number, draw: (index: number) => string) =>
  Array.from({ length: count }, (_, i) => draw(i)).join("");

export const linear = (name: string, palette: string[], horizontal = false) =>
  `<linearGradient id="${name}" x2="${horizontal ? 1 : 0}" y2="${horizontal ? 0 : 1}">${
    palette.map((c, i) => `<stop offset="${i / (palette.length - 1)}" stop-color="${c}"/>`).join("")
  }</linearGradient>`;

export const glow = (id: string, color: string) =>
  `<radialGradient id="${id}"><stop stop-color="${color}"/><stop offset=".4" stop-color="${color}" stop-opacity=".4"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;

export const mirror = (markup: string) =>
  markup + `<g transform="scale(-1 1)">${markup}</g>`;

export const orbit = (count: number, markup: string) =>
  repeat(count, i => `<g transform="rotate(${360 * i / count})">${markup}</g>`);

export const spark = `<path d="M0-8 1.7-2 7 0 1.7 2 0 8-1.7 2-7 0-1.7-2Z"/>`;

export const gem = (x: number, y: number, size: number, hue = "#65f3ea") =>
  `<g transform="translate(${x} ${y}) scale(${size})">
    <path d="M0-11 8 0 0 11-8 0Z" fill="${hue}" stroke="#42253b" stroke-width="2"/>
    <path d="M0-10 0 0-7 0Z" fill="#fff" opacity=".7"/><path d="M0 0 7 0 0 10Z" fill="#231537" opacity=".53"/>
    <path d="M0-6 3 0 0 6-3 0Z" fill="#fffbe4"/>
  </g>`;

export function svg(art: Illustration, density = 1) {
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${art.width * density}" height="${art.height * density}" viewBox="0 0 ${art.width} ${art.height}">${art.body}</svg>`;
}

export function dataImage(art: Illustration, density = 1) {
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg(art, density));
}

export const icon = (width: number, height: number, body: string): Illustration =>
  ({ width, height, body: `<g transform="translate(${width / 2} ${height / 2})">${body}</g>` });

export const gold = linear("gilt", ["#fffac6", "#ffc35c", "#b35720", "#f7ce80"]);
export const enamel = linear("enamel", ["#c8e8e6", "#578599", "#233451", "#10162c"]);
export const outline = 'stroke="#090b1c" stroke-linejoin="round" stroke-linecap="round" stroke-width="3"';
