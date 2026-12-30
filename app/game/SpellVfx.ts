import type * as Phaser from "phaser";
import { spellColors, type SpellId } from "./art/spells";

type Point = { x: number; y: number };
type Frame = { x: number; y: number; w: number; h?: number; alpha: number; angle?: number };
type Paint = (progress: number) => Frame;
type Layer = {
  sprite: Phaser.GameObjects.Image;
  start: number;
  length: number;
  paint: Paint;
};

const TAU = Math.PI * 2;
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const swell = (p: number) => 1 - (1 - p) ** 3;
const flare = (p: number, attack = .12, decay = .42) => Math.min(1, p / attack, (1 - p) / decay);
const offset = (point: Point, angle: number, radius: number) =>
  ({ x: point.x + Math.cos(angle) * radius, y: point.y + Math.sin(angle) * radius });
const rayTo = (from: Point, to: Point) => {
  const dx = to.x - from.x, dy = to.y - from.y;
  return { angle: Math.atan2(dy, dx), distance: Math.hypot(dx, dy) };
};
const copy = ({ x, y }: Point) => ({ x, y });

/**
 * A score is one pause-aware Phaser counter, not one timer/tween per particle.
 * Point snapshots are intentional: the actor may be destroyed by the same hit.
 * Sizes here are world units, independent of atlas density and camera zoom.
 */
class Score {
  readonly layers: Layer[] = [];
  private duration = 0;
  private clock?: Phaser.Tweens.Tween;
  private readonly tint: number;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly id: SpellId,
    private readonly rank: number,
    private readonly calm: boolean,
  ) {
    this.tint = parseInt(spellColors[id].slice(1), 16);
  }

  // 13–17: below hostile cues (18); 23: thin strikes below both bullet layers.
  private add(key: string, start: number, length: number, paint: Paint,
    depth = 14, tint?: number, light = false) {
    const sprite = this.scene.add.image(0, 0, "vfx-" + key).setDepth(depth).setVisible(false);
    if (tint !== undefined) sprite.setTint(tint);
    if (light) sprite.setBlendMode("ADD");
    this.layers.push({ sprite, start, length, paint });
    this.duration = Math.max(this.duration, start + length);
  }

  start(done: () => void) {
    if (!this.layers.length) { done(); return; }
    this.clock = this.scene.tweens.addCounter({
      from: 0, to: this.duration, duration: this.duration,
      onUpdate: tween => this.frame(tween.getValue() ?? 0),
      onComplete: () => {
        this.clock = undefined;
        this.dispose();
        done();
      },
    });
  }

  private frame(time: number) {
    for (const { sprite, start, length, paint } of this.layers) {
      const p = (time - start) / length;
      if (p < 0 || p >= 1) {
        if (sprite.visible) sprite.setVisible(false);
        continue;
      }
      const { x, y, w, h, angle, alpha } = paint(p);
      sprite.setVisible(true).setPosition(x, y).setAlpha(clamp(alpha))
        .setRotation(angle ?? 0).setScale(w / sprite.width, h === undefined ? w / sprite.width : h / sprite.height);
    }
  }

  dispose() {
    if (this.clock && !this.clock.isDestroyed()) {
      this.scene.tweens.remove(this.clock);
      this.clock.destroy();
    }
    this.clock = undefined;
    for (const { sprite } of this.layers) if (sprite.scene) sprite.destroy();
    this.layers.length = 0;
  }

  private seal(at: Point, radius: number, delay = 0, duration = 650) {
    this.add("rose", delay, duration, p => ({
      ...at, w: radius * 2.24 * (this.calm ? 1 : .54 + .46 * swell(clamp(p * 3))),
      angle: this.calm ? 0 : -.38 + p * .75,
      alpha: flare(p, .17, .55) * (this.calm ? .38 : .52),
    }), 13, this.tint, true);
  }

  private wave(at: Point, radius: number, delay = 0, duration = 520, collapse = false) {
    if (this.calm) return;
    this.add("wave", delay, duration, p => ({
      ...at, w: 2.2 * radius * (collapse ? 1 - .86 * p ** 2 : .16 + .84 * swell(p)),
      angle: p * (collapse ? -1.6 : 1.6), alpha: .52 * flare(p, .07, .68),
    }), 14, this.tint, true);
  }

  private flash(at: Point, size: number, delay = 0) {
    if (this.calm) return;
    this.add("flash", delay, 295, p => ({
      ...at, w: size * (.54 + .46 * swell(p)), angle: p * .65,
      alpha: flare(p, .08, .88),
    }), 23, this.tint, true);
  }

  /** A crisp focal glyph makes the damage moment readable in a crowded room. */
  private impactGlyph(at: Point, size: number, delay = 0, tint = this.tint) {
    if (this.calm) return;
    this.add("burst", delay, 360, p => ({
      ...at,
      w: size * (.18 + .82 * swell(clamp(p * 1.8))) * (1 - .18 * p),
      angle: p * 1.4,
      alpha: .9 * flare(p, .08, .7),
    }), 18, tint, true);
    this.add("flash", delay + 28, 250, p => ({
      ...at,
      w: size * (.45 + .55 * swell(p)),
      angle: -p * .8,
      alpha: .56 * flare(p, .06, .82),
    }), 19, tint, true);
  }

  private motes(at: Point, radius: number, count: number, delay = 0, inward = false) {
    if (this.calm) return;
    for (let i = 0; i < count; i++) {
      const aim = i * 2.4 + (at.x + at.y) * .011;
      const dist = radius * (.64 + (i * .27) % .38);
      const size = 20 + (i * 11) % 19;
      this.add("flash", delay + (i * 31) % 135, 330 + (i * 41) % 268, p => ({
        ...offset(at, aim + (inward ? -p * 2.15 : p * .23), dist * (inward ? 1 - p * p : swell(p))),
        w: size * (1 - p * .45), angle: aim + p, alpha: flare(p, .13, .68),
      }), 23, i % 4 ? this.tint : 0xfff6c2, true);
    }
  }

  private lance(from: Point, to: Point, kind: "arc" | "ray" | "trail", width: number, delay: number, length: number) {
    const { angle, distance } = rayTo(from, to);
    if (distance < 1) return;
    const center = offset(from, angle, distance / 2);
    this.add(kind, delay, length, p => {
      const stretch = this.calm ? 1 : swell(clamp(p * 6));
      const jitter = kind === "arc" && !this.calm ? Math.sin(p * 15) * .39 : 0;
      return {
        ...(stretch === 1 ? center : offset(from, angle, distance * stretch / 2)),
        w: distance * stretch, h: width * (1 + jitter) * (this.calm ? .63 : 1 - .63 * p ** 2),
        angle, alpha: flare(p, .085, .65) * (this.calm ? .43 : .88),
      };
    }, kind === "trail" ? 15 : 17);
  }

  private meteors(primary: Point, targets: Point[]) {
    const sites = targets.length ? targets.slice(0, 6) : [primary];
    sites.forEach((at, i) => {
      const delay = i * 55;
      this.seal(at, 92, delay, 520);
      if (this.calm) return;
      // Impact rock is at 70 units below the centre of its painted tail.
      this.add("fall", delay, 260, p => {
        const angle = Math.PI * .62;
        return {
          ...offset(at, angle + Math.PI, (1 - p ** 2) * 255 + 55), w: 69,
          alpha: Math.min(p * 6, 1), angle: angle - Math.PI / 2,
        };
      }, 17);
      this.add("burst", delay + 207, 380, p => ({
        ...at, w: 186 * (.22 + .78 * swell(p)), angle: p * .41, alpha: flare(p, .14, .76) * .81,
      }), 15, undefined, true);
      this.flash(at, 135, delay + 223);
      this.wave(at, 92, delay + 215, 430);
    });
    this.motes(primary, 120, 5 + this.rank, 246);
  }

  private frost(from: Point) {
    this.seal(from, 255, 0, 840);
    this.wave(from, 255, 0, 720);
    if (this.calm) return;
    const n = 12 + this.rank * 2;
    for (let i = 0; i < n; i++) {
      const a = i * TAU / n;
      this.add("ice", i % 2 ? 68 : 0, 685, p => ({
        ...offset(from, a + .26 * (1 - swell(p)), 38 + (i % 2 ? 147 : 185) * swell(p)),
        w: (i % 2 ? 19 : 39) * (.5 + .5 * swell(clamp(p * 4))),
        angle: a + Math.PI / 2 + .35 * (1 - p), alpha: .62 * flare(p, .11, .4),
      }), 16);
    }
    this.motes(from, 275, n - 5, 177);
  }

  private chain(from: Point, points: Point[]) {
    this.seal(from, 65, 0, 360);
    points.slice(0, 8).forEach((at, i) => {
      const prev = i ? points[i - 1] : from;
      const delay = this.calm ? 0 : i * 55;
      this.lance(prev, at, "arc", 62 + this.rank * 4, delay, 450);
      this.flash(at, 138, delay + 56);
      this.wave(at, 55, delay + 52, 340);
      this.impactGlyph(at, 82, delay + 44);
      if (!this.calm && i % 2 === 0) this.motes(at, 68, 4, delay);
    });
  }

  private vines(at: Point) {
    this.seal(at, 165, 0, 950);
    if (this.calm) return;
    this.add("tendrils", 0, 865, p => ({
      ...at, w: 355 * (.39 + .61 * swell(clamp(p * 3))),
      angle: -.82 * swell(p), alpha: .58 * flare(p, .21, .55),
    }), 15);
    const count = 6 + this.rank;
    for (let i = 0; i < count; i++) {
      const angle = i * TAU / count;
      const root = offset(at, angle, i % 2 ? 140 : 95);
      const size = i % 2 ? 61 : 78;
      this.add("vine", i * 23, 740, p => {
        const height = size * swell(clamp(p * 3.3));
        return {
          x: root.x, y: root.y + (size - height) * .42, w: size, h: height,
          angle: Math.cos(angle) * .52 + Math.sin(p * 9) * .11,
          alpha: .88 * flare(p, .12, .46),
        };
      }, 17);
      if (!(i % 2)) this.flash(offset(root, -Math.PI / 2, 21), 78, i * 23 + 205);
    }
    this.motes(at, 165, 13, 240);
  }

  private blades(from: Point) {
    this.seal(from, 95, 0, 720);
    this.wave(from, 108);
    if (this.calm) return;
    this.add("swipe", 0, 710, p => ({
      ...from, w: 246 * (.56 + .44 * swell(clamp(p * 2.4))),
      angle: .95 + p * 4.3, alpha: .88 * flare(p, .18, .52),
    }), 14, undefined, true);
    const count = 4 + this.rank;
    for (let i = 0; i < count; i++) {
      this.add("sword", 0, 665, p => {
        const a = i * TAU / count + p * 3.95;
        return {
          ...offset(from, a, 42 + 53 * swell(clamp(p * 3))),
          w: 31, angle: a + Math.PI * (.52 + p * .32), alpha: .9 * flare(p, .17, .48),
        };
      }, 16);
      this.add("flash", 60, 495, p => {
        const a = i * TAU / count + p * 3.24;
        return { ...offset(from, a, 102), w: 104, h: 27, angle: a + Math.PI / 2, alpha: .81 * flare(p) };
      }, 15, this.tint, true);
    }
  }

  private nova(from: Point) {
    this.seal(from, 141, 0, 470);
    this.wave(from, 455, 70, 690);
    if (this.calm) return;
    this.add("nova", 0, 630, p => ({
      ...from, w: 230 * (.16 + .84 * swell(p)), angle: p * .89, alpha: .68 * flare(p, .19, .75),
    }), 15, undefined, true);
    const rays = 12 + this.rank * 2;
    for (let i = 0; i < rays; i++) {
      const a = i * TAU / rays;
      this.add("flash", i % 2 ? 85 : 0, 627, p => ({
        ...offset(from, a, 38 + 820 * p ** 1.7), w: 120 + p * 180, h: 55 - p * 30,
        angle: a, alpha: .79 * flare(p, .17, .5),
      }), 17, i % 2 ? this.tint : 0xffbc59, true);
    }
    this.motes(from, 224, 10, 143);
  }

  private singularity(at: Point) {
    this.seal(at, 210, 0, 935);
    this.wave(at, 210, 0, 850, true);
    if (this.calm) return;
    this.add("spiral", 0, 995, p => ({
      ...at, w: 412 * (.2 + .8 * swell(clamp(p * 4))) * (1 - .62 * p ** 3),
      angle: -4.1 * p, alpha: .72 * flare(p, .22, .31),
    }), 15);
    this.add("spiral", 85, 838, p => ({
      ...at, w: 300 - 96 * p, angle: .97 - 5.8 * p, alpha: .46 * flare(p, .2, .4),
    }), 16, undefined, true);
    this.motes(at, 224, 11 + this.rank * 2, 102, true);
  }

  private firebird(from: Point, target: Point) {
    const { angle } = rayTo(from, target);
    const dx = Math.cos(angle), dy = Math.sin(angle);
    // Targets may be an actor in the middle; finish at the far wall regardless.
    const edge = (v: number, n: number, limit: number) =>
      Math.abs(v) < .0001 ? Infinity : ((v > 0 ? limit : 0) - n) / v;
    const range = Math.max(1, Math.min(edge(dx, from.x, 960), edge(dy, from.y, 640)));
    this.seal(from, 68, 0, 420);
    if (this.calm) {
      this.add("bird", 0, 465, p => ({
        ...offset(from, angle, range * .52), w: 116, angle: angle + Math.PI / 2, alpha: .68 * flare(p),
      }));
      return;
    }
    const time = 385 + range * .27;
    this.add("bird", 0, time, p => ({
      ...offset(from, angle, range * p),
      w: 145 + 26 * Math.sin(p * 11), h: 165 + 17 * Math.cos(p * 11),
      angle: angle + Math.PI / 2, alpha: .95 * flare(p, .08, .18),
    }), 17);
    this.add("firetrail", 0, time + 160, p => {
      const lead = clamp(p * (1 + 160 / time));
      const tail = clamp((p - .25) / .75) ** 1.7;
      return {
        ...offset(from, angle, range * (lead + tail) / 2),
        w: range * (lead - tail), h: 121 + 9 * Math.sin(p * 15),
        alpha: .82 * flare(p, .13, .24), angle,
      };
    }, 15);
    const trailSprites = Math.min(14, 1 + Math.floor(range / 44));
    for (let i = 0; i < trailSprites; i++) {
      const t = i / trailSprites, at = offset(from, angle, t * range);
      this.add("burst", time * t + 41, 334, p => ({
        ...offset(at, angle + (i % 2 ? 1.57 : -1.57), (1 + p) * 16),
        w: 95 * (1 - p * .67), angle: 2 * t + p, alpha: .49 * flare(p),
      }), 14, undefined, true);
    }
    this.motes(from, 114, 6 + this.rank);
  }

  private protection(from: Point) {
    this.seal(from, 85, 0, 806);
    this.wave(from, 85, 0, 560);
    if (this.calm) return;
    for (let i = 0; i < 6; i++) {
      this.add("shield", 0, 715, p => {
        const angle = i * Math.PI / 3 + p * .87;
        return {
          ...offset(from, angle, 46 + 39 * swell(clamp(p * 2.5))),
          w: 53, h: 58, angle: angle + Math.PI / 2, alpha: .8 * flare(p, .21, .56),
        };
      }, 16);
    }
    this.motes(from, 124, 9 + this.rank, 90, true);
  }

  private rays(from: Point, points: Point[]) {
    this.seal(from, 77);
    points.slice(0, 3).forEach((at, i) => {
      const { angle, distance } = rayTo(from, at);
      this.lance(from, at, "ray", 65 + this.rank * 5, i * 26, 638);
      if (this.calm) return;
      for (let j = 0; j < 5; j++) {
        this.add("flash", 45 + j * 62, 389, p => ({
          ...offset(from, angle, Math.min(1, (.13 + j * .15) + p * .38) * distance),
          w: 54 + p * 40, h: 102 - p * 41, angle: angle + p * .45,
          alpha: .84 * flare(p),
        }), 17, [0xffaaa3, 0x7dffdb, 0xb6beff][i], true);
      }
      this.flash(at, 112, 82);
      this.impactGlyph(at, 72, 92, [0xffaaa3, 0x7dffdb, 0xb6beff][i]);
    });
    this.motes(from, 113, 10);
  }

  private phantoms(from: Point, points: Point[]) {
    this.seal(from, 75, 0, 475);
    const copies = points.length >= 2 ? points.slice(0,2)
      : [{ x: from.x - 91, y: from.y }, { x: from.x + 91, y: from.y }];
    copies.forEach((at, i) => {
      this.seal(at, 52, 115, 582);
      if (this.calm) return;
      this.motes(at, 77, 6, 112, true);
      for (let step = 0; step < 3; step++) {
        this.add("ghost", 57 * (2 - step), 574, p => {
          const t = swell(clamp(p * 1.79));
          return {
            x: from.x + (at.x - from.x) * t,
            y: from.y + (at.y - from.y) * t - Math.sin(t * Math.PI) * (24 + 9 * step),
            w: 72 * (.66 + .34 * t), alpha: flare(p, .23, .47) * (.28 + .25 * step),
            angle: (i ? 1 : -1) * (1 - t) * .62,
          };
        }, 15 + step);
      }
    });
  }

  private leap(from: Point, end: Point) {
    const { angle } = rayTo(from, end);
    this.lance(from, end, "trail", 85, 0, 448);
    this.seal(end, 62, 50, 465);
    this.impactGlyph(end, 112, 88, 0x9dfff6);
    if (this.calm) return;
    this.wave(from, 78, 0, 340);
    this.wave(end, 88, 80, 411);
    this.add("moon", 0, 475, p => {
      const t = swell(clamp(p * 2));
      return {
        x: from.x + t * (end.x - from.x), y: from.y + t * (end.y - from.y),
        w: 91 + p * 22, alpha: .83 * flare(p, .14, .64), angle: angle + Math.PI * .32 + .36 * p,
      };
    }, 16);
    this.motes(end, 95, 5 + this.rank, 88);
  }

  private rift(from: Point, end: Point) {
    this.lance(from, end, "trail", 52 + this.rank * 8, 0, 560);
    this.seal(end, 58, 590, 840);
    if (!this.calm) {
      this.wave(end, 76, 620, 430, true);
      this.flash(end, 104, 645);
      this.impactGlyph(end, 96, 638, 0xffb4e9);
    }
  }

  private hourglass(from: Point) {
    this.seal(from, 92, 0, 1780);
    if (this.calm) return;
    this.add("hourglass", 0, 1780, p => ({
      x: from.x, y: from.y - 54, w: 58 + 7 * Math.sin(p * Math.PI),
      angle: p * 4.8, alpha: .86 * flare(p, .12, .25),
    }), 17, undefined, true);
    this.motes(from, 105, 8, 80, true);
  }

  compose(from: Point, points: Point[]) {
    const primary = points[0] ?? from;
    switch (this.id) {
      case "meteor": this.meteors(primary, points); break;
      case "frost": this.frost(from); break;
      case "chain": this.chain(from, points); break;
      case "vine": this.vines(primary); break;
      case "blade": this.blades(from); break;
      case "nova": this.nova(from); break;
      case "void": this.singularity(primary); break;
      case "phoenix": this.firebird(from, primary); break;
      case "aegis": this.protection(from); break;
      case "prism": this.rays(from, points); break;
      case "ghost": this.phantoms(from, points); break;
      case "comet": this.leap(from, primary); break;
      case "rift": this.rift(from, primary); break;
      case "hourglass": this.hourglass(from); break;
    }
  }
}

/** Self-contained visual playback; damage, timing and aiming belong to the game. */
export class SpellVfx {
  private readonly playing = new Set<Score>();

  constructor(private readonly scene: Phaser.Scene, private readonly calm: () => boolean, private readonly clarity: () => boolean = () => true) {}

  cast(id: SpellId, from: Point, targets: Point[], power = 1) {
    const reduced = this.calm();
    const rank = Math.min(4, Math.max(1, Math.round(power) || 1));
    const score = new Score(this.scene, id, rank, reduced);
    score.compose(copy(from), targets.slice(0, 8).map(copy));
    if (this.clarity()) {
      for (const layer of score.layers) {
        if (layer.sprite.depth > 17) continue;
        const original = layer.paint;
        layer.paint = p => ({ ...original(p), alpha: Math.min(original(p).alpha, .72) });
      }
    }
    const limit = reduced ? 18 : 80;
    let count = score.layers.length;
    for (const other of this.playing) count += other.layers.length;
    for (const other of this.playing) {
      if (count <= limit) break;
      count -= other.layers.length;
      other.dispose();
      this.playing.delete(other);
    }
    this.playing.add(score);
    score.start(() => this.playing.delete(score));
  }

  clear() {
    for (const score of this.playing) score.dispose();
    this.playing.clear();
  }
}
