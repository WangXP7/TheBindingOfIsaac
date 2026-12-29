import { drake, spider, warden, witch } from "./beasts/minions";
import { colossus, serpent, seraph, wyrm } from "./beasts/titans";
import { terrain } from "./beasts/terrain";
import type { Illustration } from "./vector";

const mobs = { warden, witch, spider, drake };
const titans = [colossus, serpent, wyrm, seraph] as const;

export type NewMob = keyof typeof mobs;

export function beast(kind: NewMob, frame: number): Illustration {
  return mobs[kind](frame & 3);
}

/** Stone sentinel, sea serpent, obsidian dragon, fallen angel. */
export function titan(index: number, frame: number): Illustration {
  return titans[index & 3](frame & 3);
}

export function bestiary(): Record<string, Illustration> {
  const art: Record<string, Illustration> = {};
  for (const kind of Object.keys(mobs) as NewMob[]) {
    for (let f = 0; f < 4; f++) art[`${kind}-${f}`] = beast(kind, f);
  }
  for (let i = 0; i < titans.length; i++) {
    for (let f = 0; f < 4; f++) art[`titan-${i}-${f}`] = titan(i, f);
    art[`terrain-${i}`] = terrain(i);
  }
  return art;
}
