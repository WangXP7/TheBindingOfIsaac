import { heroSprite } from "./heroes";
import { province } from "./provinces";
import { heroIds, regions } from "../campaign";
import { reliquary } from "./reliquary";
import { atmosphere } from "./atmosphere";
import { bestiary } from "./bestiary";
import { spellTextures } from "./spells";
import { asset, ITEMS } from "../content";
import { costume, guardian, moth, oracle, ram, vestments, wanderer, wisp } from "./actors";
import { chamber, rock } from "./chambers";
import { brazier, fx, gate, magicCircle } from "./magic";
import { relic } from "./relics";
import { carpet, charm, dais, offering } from "./sanctuary";
import { dataImage, type Illustration } from "./vector";

export const DENSITY = 2;

/** Shared by the Phaser cache and the contact-sheet / asset exporter. */
export function illustrations(): Record<string, Illustration> {
  const art: Record<string, Illustration> = { ...fx, ...spellTextures(), ...bestiary(), ...reliquary(), ...atmosphere() };
  art.offering = offering();
  regions.forEach((_,i)=>{art["province-"+i]=province(i);});
  for (const kind of ["start", "treasure", "boss"] as const) art["dais-" + kind] = dais(kind);
  for (let level = 1; level <= 3; level++) {
    art["carpet-" + level] = carpet(level);
    art["charm-" + level] = charm(level);
    art[`room-${level}`] = chamber(level);
    art[`rock-${level}`] = rock(level);
    art[`fire-${level}`] = brazier(level);
    for (let f = 0; f < 4; f++) art[`boss-${level}-${f}`] = guardian(level, f);
  }
  for (let f = 0; f < 4; f++) {
    for (const id of heroIds) {
      art[`hero-${id}-${f}`] = heroSprite(id,f);
      art[`away-${id}-${f}`] = heroSprite(id,f,true);
    }
    art[`player-${f}`] = wanderer(f);
    art[`back-${f}`] = wanderer(f, true);
    art[`fly-${f}`] = moth(f);
    art[`charger-${f}`] = ram(f);
    art[`shooter-${f}`] = oracle(f);
    art[`summon-${f}`] = wisp(f);
  }
  for (const item of ITEMS) {
    art[`gear-${item.id}`] = costume(item.id as keyof typeof vestments);
    art[`item-${item.id}`] = relic(item);
    art[`altar-${item.id}`] = magicCircle(item.color);
  }
  for (const kind of ["normal", "sealed", "boss", "treasure", "visited"] as const) {
    art[`door-${kind}`] = gate(kind);
  }
  return art;
}

export async function loadAtlas() {
  // Keep the high-detail atlas on desktop GPUs, while avoiding a large
  // decoded texture spike on memory-constrained mobile browsers. The game
  // world is still rendered at the same logical size, only the backing atlas
  // density changes when the browser explicitly reports <= 4 GiB.
  const deviceMemory = typeof navigator !== "undefined"
    ? (navigator as Navigator & { deviceMemory?: number }).deviceMemory
    : undefined;
  const runtimeDensity = deviceMemory !== undefined && deviceMemory <= 4 ? 1 : DENSITY;
  const entries = await Promise.all(Object.entries(illustrations()).map(async ([key, art]) => {
    const image = new Image();
    image.src = dataImage(art, /^(terrain|province)-/.test(key) ? 1 : runtimeDensity);
    try {
      await image.decode();
    } catch {
      throw new Error(`无法加载场景素材：${key}`);
    }
    // Decode once. In particular, never reparse the mosaic's SVG on camera motion.
    const canvas = document.createElement("canvas");
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("设备无法创建画布");
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(image, 0, 0);
    return [key, canvas] as const;
  }));
  return new Map<string,HTMLCanvasElement>(entries);
}

// Load background plates off the critical path. The vector chamber is always usable.
export async function loadPlate(name:string) {
  const image = new Image();
  image.src = asset("/scenes/"+name+".webp");
  await image.decode();
  return image;
}
