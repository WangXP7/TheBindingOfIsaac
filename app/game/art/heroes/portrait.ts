import type { Illustration } from "../vector";
import { inks, paint, type HeroId } from "./palette";
import { haloDisc, varnish, flecks } from "./portrait-kit";
import { ember } from "./ember";
import { frost } from "./frost";
import { storm } from "./storm";
import { bloom } from "./bloom";

const painters = { ember, frost, storm, bloom };

export function heroPortrait(id: HeroId): Illustration {
  const c = paint[id];
  const body = inks(c) + varnish(c,id) + `<g stroke-linejoin="round" stroke-linecap="round">${
    haloDisc(c) + `<g transform="translate(4 0) scale(.978 1)">${painters[id](c)}</g>` + flecks(c)
  }</g>`;
  return { width: 360, height: 440, body };
}
