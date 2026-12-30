import type * as Phaser from "phaser";
import { SpellVfx } from "./SpellVfx";
import type { SpellId } from "./art/spells";

type Point = { x: number; y: number };
type Sprite = Phaser.Physics.Arcade.Sprite;
type Image = Phaser.GameObjects.Image;
type Enemy = { id: string; sprite: Sprite; alive: boolean; isBoss: boolean; radius: number };

export type CastContext = {
  player: Sprite;
  time: number;
  aim: Point;
  move: Point;
  enemies: Enemy[];
  bullets: Sprite[];
  damage: (id: string, n: number) => void;
  freeze: (id: string, ms: number) => void;
  guard: (ms: number) => void;
  obstacle: (x: number, y: number) => boolean;
  power: number;
  cue: (id: SpellId) => void;
};

const TAU = Math.PI * 2;
const copy = ({ x, y }: Point) => ({ x, y });
const distance = (p: Point, q: Point) => Math.hypot(q.x - p.x, q.y - p.y);
const angleTo = (p: Point, q: Point) => Math.atan2(q.y - p.y, q.x - p.x);
const offset = (p: Point, angle: number, length: number): Point =>
  ({ x: p.x + Math.cos(angle) * length, y: p.y + Math.sin(angle) * length });
const moving = (v: Point) => Math.hypot(v.x, v.y) > .05;
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(v, max));
const inside = (at: Point, pad = 72) =>
  ({ x: clamp(at.x, pad, 960 - pad), y: clamp(at.y, pad, 640 - pad) });
const live = (e: Enemy) => e.alive && e.sprite.active;

function rayEnd(from: Point, angle: number) {
  const edge = (v: number, n: number, limit: number) =>
    Math.abs(v) < .0001 ? Infinity : ((v > 0 ? limit : 0) - n) / v;
  return offset(from, angle, Math.max(0,
    Math.min(edge(Math.cos(angle), from.x, 960), edge(Math.sin(angle), from.y, 640))));
}

function distanceToSegment(at: Point, start: Point, end: Point) {
  const dx = end.x - start.x, dy = end.y - start.y;
  const factor = clamp(((at.x - start.x) * dx + (at.y - start.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  return Math.hypot(start.x + dx * factor - at.x, start.y + dy * factor - at.y);
}

function nearest(at: Point, enemies: Enemy[], heading?: number) {
  let winner: Enemy | undefined;
  let best = Infinity;
  for (const enemy of enemies) {
    if (!live(enemy)) continue;
    const bias = heading === undefined ? 0 : (1 - Math.cos(heading - angleTo(at, enemy.sprite))) * 510;
    const score = distance(at, enemy.sprite) + bias;
    if (score < best) { best = score; winner = enemy; }
  }
  return winner;
}

type Step = (ctx: CastContext, elapsed: number, delta: number) => void;
type Effect = { start: number; age: number; life: number; images: Image[]; step: Step };

/**
 * Each spell runs on the same pause-aware combat clock as the room. No delayed
 * damage lives on Phaser timers and no effect retains the room's original
 * snapshot. A hit can synchronously end an encounter and invalidate the rest.
 */
export class Casting {
  private readonly vfx: SpellVfx;
  private readonly effects = new Set<Effect>();
  private room = 0;
  private protectedUntil = 0;
  get shieldUntil() { return this.protectedUntil; }

  constructor(private readonly scene: Phaser.Scene, private readonly calm: () => boolean, clarity: () => boolean = () => true) {
    this.vfx = new SpellVfx(scene, calm, clarity);
  }

  clear() {
    this.room++;
    this.protectedUntil = 0;
    this.vfx.clear();
    for (const effect of this.effects) this.dispose(effect);
  }

  private dispose(effect: Effect) {
    this.effects.delete(effect);
    for (const sprite of effect.images) if (sprite.scene) sprite.destroy();
  }

  private image(key: string, width: number, depth = 16, alpha = 1) {
    const obj = this.scene.add.image(0, 0, "vfx-" + key);
    return obj.setScale(width / obj.width).setDepth(depth).setAlpha(alpha);
  }

  private span(start: number, life: number, images: Image[], step: Step) {
    this.effects.add({ start, age: -1, life, images, step });
  }

  update(ctx: CastContext) {
    for (const effect of this.effects) {
      const next = Math.min(ctx.time - effect.start, effect.life);
      if (next < 0 || next <= effect.age) continue;
      const dt = next - Math.max(0, effect.age);
      effect.age = next;
      effect.step(ctx, next, dt);
      if (next >= effect.life && this.effects.has(effect)) this.dispose(effect);
    }
  }

  cast(id: SpellId, rank: number, ctx: CastContext): boolean {
    if (!ctx.player.active) return false;
    const from = copy(ctx.player);
    const tier = clamp(Math.round(rank) || 1, 1, 4);
    const power = (1 + .25 * (tier - 1)) * clamp(ctx.power, 1, 3);
    const aiming = moving(ctx.aim);
    const heading = aiming ? Math.atan2(ctx.aim.y, ctx.aim.x) : undefined;
    const chosen = nearest(from, ctx.enemies, heading);
    const direction = heading ?? (chosen ? angleTo(from, chosen.sprite) : 0);
    const primary = chosen ? copy(chosen.sprite) : inside(offset(from, direction, 188));
    const targets: Point[] = [];
    const now = ctx.time, epoch = this.room;
    const damage = (frame: CastContext, target: Enemy, amount: number, freeze = 0) => {
      if (this.room !== epoch || !live(target)) return;
      if (freeze > 0) frame.freeze(target.id, freeze * (target.isBoss ? .25 : 1));
      frame.damage(target.id, amount * power);
    };

    switch (id) {
      case "meteor": {
        // Spread the salvo over real opponents first. Overlapping impacts are
        // strongest on the first hit; six rocks must not multiply boss damage.
        const others = ctx.enemies.filter(e => live(e) && e !== chosen)
          .sort((a,b) => distance(primary, a.sprite) - distance(primary, b.sprite));
        targets.push(primary);
        for (let i = 0; i < 1 + tier; i++) {
          targets.push(others[i] ? copy(others[i].sprite) : inside(offset(primary, direction + i * 2.4, 72)));
        }
        let dropped = 0;
        const struck = new Set<string>();
        this.span(now, 260 + targets.length * 55, [], (frame, age) => {
          while (this.room === epoch && dropped < targets.length && age >= 225 + dropped * 55) {
            const at = targets[dropped++];
            for (const e of frame.enemies) if (live(e) && distance(at, e.sprite) <= 92 + e.radius) {
              damage(frame, e, struck.has(e.id) ? 2.4 / (tier + 1) : 21);
              struck.add(e.id);
            }
          }
        });
        break;
      }
      case "frost": {
        const caught = new Set<string>();
        this.span(now, 450, [], (frame, age) => {
          const radius = 255 * (1 - .8 * (1 - age / 450) ** 3);
          for (const bullet of frame.bullets) {
            if (bullet.active && distance(from, bullet) <= radius + 7) bullet.destroy();
          }
          for (const e of frame.enemies) {
            if (!live(e) || caught.has(e.id) || distance(from, e.sprite) > radius + e.radius) continue;
            caught.add(e.id);
            damage(frame, e, 16, 2600);
          }
        });
        break;
      }
      case "chain": {
        const pending = ctx.enemies.filter(live);
        const order: string[] = [];
        let next = chosen;
        while (next && order.length < 8) {
          targets.push(copy(next.sprite));
          order.push(next.id);
          pending.splice(pending.indexOf(next), 1);
          next = nearest(next.sprite, pending);
        }
        if (!targets.length) targets.push(primary);
        let jumped = 0;
        this.span(now, 55 * targets.length + 60, [], (frame, age) => {
          while (jumped < order.length && age >= 55 * jumped + 35) {
            const target = order[jumped++];
            const enemy = frame.enemies.find(e => e.id === target);
            if (enemy) damage(frame, enemy, 17, 680);
          }
        });
        break;
      }
      case "vine": {
        targets.push(primary);
        const garden = this.image("tendrils", 350, 13, .56).setPosition(primary.x, primary.y);
        const roots = this.image("vine", 54, 14, .66).setPosition(primary.x, primary.y);
        const bound = new Set<string>();
        let tick = 0;
        this.span(now, 3000, [garden, roots], (frame, age) => {
          if (!this.calm()) garden.setRotation(-.00038 * age);
          const until = Math.min(6, 1 + Math.floor(age / 500));
          for (const e of frame.enemies) {
            if (this.room !== epoch) return;
            if (!live(e) || distance(primary, e.sprite) > 165 + e.radius) continue;
            if (!bound.has(e.id)) {
              bound.add(e.id);
              frame.freeze(e.id, (3000 - age) * (e.isBoss ? .25 : 1));
            }
            if (until > tick) damage(frame, e, 4 * (until - tick));
          }
          tick = until;
        });
        break;
      }
      case "blade": {
        const swords = Array.from({ length: 4 + tier }, () => this.image("sword", 26, 17, .96));
        const hitAt = new Map<string, number>();
        this.span(now, 6000, swords, (frame, age) => {
          swords.forEach((sword, i) => {
            const a = i * TAU / swords.length + age * .0048;
            const at = offset(frame.player, a, 95);
            sword.setPosition(at.x, at.y).setRotation(a + Math.PI * .65);
          });
          for (const e of frame.enemies) {
            if (this.room !== epoch) return;
            if (!live(e) || (hitAt.get(e.id) ?? 0) > age || distance(frame.player, e.sprite) > 123 + e.radius) continue;
            if (!swords.some(s => distance(s, e.sprite) <= e.radius + 26)) continue;
            hitAt.set(e.id, age + 665);
            damage(frame, e, 3.3);
          }
        });
        break;
      }
      case "nova": {
        // The first frame clears bullets immediately, even when cast defensively.
        const hit = new Set<string>();
        this.span(now, 645, [], (frame, age) => {
          if (age === 0) for (const b of frame.bullets) if (b.active) b.destroy();
          const radius = age >= 645 ? Infinity : 57 + 1110 * (age / 645) ** 1.65;
          for (const e of frame.enemies) {
            if (!live(e) || hit.has(e.id) || distance(from, e.sprite) > radius + e.radius) continue;
            hit.add(e.id);
            damage(frame, e, 16);
          }
        });
        break;
      }

      case "void": {
        targets.push(primary);
        const field = this.image("spiral", 420, 13, .49).setPosition(primary.x, primary.y);
        const orb = this.image("orb", 90, 14).setPosition(primary.x, primary.y);
        let tick = 0;
        this.span(now, 4000, [field, orb], (frame, age) => {
          if (!this.calm()) {
            field.setRotation(-.0017 * age);
            orb.setRotation(.0013 * age);
          }
          const until = Math.min(8, 1 + Math.floor(age / 500));
          for (const b of frame.bullets) {
            if (!b.active) continue;
            const d = distance(primary, b);
            if (d < 46) b.destroy();
            else if (d <= 210) {
              b.setVelocity((primary.x - b.x) * 345 / d, (primary.y - b.y) * 345 / d);
            }
          }
          for (const e of frame.enemies) {
            if (this.room !== epoch) return;
            if (!live(e)) continue;
            const d = distance(primary, e.sprite);
            if (d > 210 + e.radius) continue;
            // Move via Arcade velocity so solids keep their collision rules.
            if (!e.isBoss && e.sprite.body && !e.sprite.body.immovable) {
              const factor = 164 / Math.max(64, d);
              e.sprite.setVelocity((primary.x - e.sprite.x) * factor, (primary.y - e.sprite.y) * factor);
            }
            if (until > tick) damage(frame, e, 3.25 * (until - tick));
          }
          tick = until;
        });
        break;
      }
      case "phoenix": {
        const end = rayEnd(from, direction);
        targets.push(end);
        const length = distance(from, end), flight = 385 + length * .27;
        const fire = this.image("firetrail", length, 13, .57)
          .setPosition((from.x + end.x) / 2, (from.y + end.y) / 2)
          .setRotation(direction).setDisplaySize(length, 93);
        const counts = new Map<string, { next: number; hits: number }>();
        this.span(now, 2250, [fire], (frame, age) => {
          const front = Math.min(1, age / flight);
          const at = offset(from, direction, length * front);
          fire.setDisplaySize(length * front, 93).setPosition((from.x + at.x) / 2, (from.y + at.y) / 2)
            .setAlpha(.48 * clamp((2250 - age) / 530, 0, 1));
          for (const e of frame.enemies) {
            if (!live(e) || distanceToSegment(e.sprite, from, at) > 55 + e.radius) continue;
            const mark = counts.get(e.id) ?? { next: 0, hits: 0 };
            if (age < mark.next || mark.hits >= 4) continue;
            damage(frame, e, mark.hits === 0 ? 17 : 3);
            counts.set(e.id, { next: age + 490, hits: mark.hits + 1 });
          }
        });
        break;
      }
      case "aegis": {
        this.protectedUntil = Math.max(this.protectedUntil, now + 2600);
        ctx.guard(2600);
        const barrier = this.image("wave", 186, 17, .88).setTint(0x70ffdd);
        const badge = this.image("shield", 37, 17);
        let reflected = -1;
        const count = new Map<string,number>();
        this.span(now, 2600, [barrier, badge], (frame, age) => {
          const p = frame.player;
          barrier.setPosition(p.x,p.y);
          badge.setPosition(p.x,p.y - 66);
          if (!this.calm()) barrier.setRotation(age * .001);
          for (const b of frame.bullets) {
            if (this.room !== epoch) return;
            if (!b.active || distance(p,b) > 85) continue;
            const origin = copy(b);
            b.destroy();
            const victim = nearest(origin, frame.enemies);
            if (!victim || age < reflected || (count.get(victim.id) ?? 0) >= 6) continue;
            reflected = age + 156;
            count.set(victim.id, 1 + (count.get(victim.id) ?? 0));
            this.bolt(frame, origin, victim, 0x71ffdb, damage, 4.25);
          }
        });
        break;
      }
      case "prism": {
        for (const angle of [direction, direction - .36, direction + .36]) targets.push(rayEnd(from, angle));
        const hit = new Set<string>();
        this.span(now, 480, [], (frame, age) => {
          for (const e of frame.enemies) {
            if (!live(e) || hit.has(e.id)) continue;
            if (!targets.some((end, i) => age >= i * 26 && distanceToSegment(e.sprite, from, end) <= e.radius + 25)) continue;
            hit.add(e.id);
            damage(frame, e, 21);
          }
        });
        break;
      }

      case "ghost": {
        const flanks = (at: Point) => [-1,1].map(side => inside({ x: at.x + side * 84, y: at.y - 25 }));
        targets.push(...flanks(from));
        const copies = targets.map(() => this.image("ghost", 52, 17, .86));
        const next = [280,545];
        this.span(now, 6000, copies, (frame, age) => {
          const destinations = flanks(frame.player);
          copies.forEach((image,i) => {
            const at = destinations[i];
            const bob = this.calm() ? 0 : Math.sin(age * .004 + i * Math.PI) * 5;
            image.setPosition(at.x, at.y + bob).setAlpha(.8 * clamp(age / 340,0,1));
            if (age < next[i]) return;
            const victim = nearest(image, frame.enemies);
            if (!victim) return;
            next[i] = age + 925;
            this.bolt(frame, image, victim, 0xcfa6ff, damage, 2.15);
          });
        });
        break;
      }
      case "comet": {
        const heading = moving(ctx.move) ? Math.atan2(ctx.move.y, ctx.move.x) : direction;
        let end = from;
        for (let step = 1; step <= 55; step++) {
          const at = offset(from, heading, step * 3);
          if (at.x < 68.999 || at.y < 68.999 || at.x > 891.001 || at.y > 571.001 || ctx.obstacle(at.x, at.y)) break;
          end = at;
        }
        if (distance(from,end)<3) return false;
        targets.push(end);
        ctx.player.setPosition(end.x, end.y);
        ctx.player.body?.reset(end.x,end.y);
        ctx.guard(420);
        this.span(now, 0, [], frame => {
          for (const e of frame.enemies) {
            if (live(e) && distanceToSegment(e.sprite, from, end) <= 40 + e.radius) damage(frame, e, 16);
          }
        });
        break;
      }
      case "rift": {
        const end = rayEnd(from, direction);
        targets.push(end);
        const mark = this.image("rift", 54, 14, .78).setPosition(end.x, end.y);
        const hit = new Set<string>();
        this.span(now, 1450, [mark], (frame, age) => {
          const scale = .55 + .45 * clamp(age / 330, 0, 1);
          mark.setScale(scale, scale);
          if (age < 620) return;
          const radius = 54 + tier * 8;
          for (const e of frame.enemies) {
            if (!live(e) || hit.has(e.id) || distance(end, e.sprite) > radius + e.radius) continue;
            hit.add(e.id);
            damage(frame, e, 22);
            if (e.isBoss) frame.freeze(e.id, 320);
          }
        });
        break;
      }
      case "hourglass": {
        const sigil = this.image("hourglass", 64, 17, .86).setPosition(from.x, from.y - 54);
        this.span(now, 1800, [sigil], (frame, age) => {
          sigil.setPosition(frame.player.x, frame.player.y - 54).setRotation(age * .0012);
          for (const bullet of frame.bullets) {
            if (!bullet.active) continue;
            bullet.setVelocity((bullet.body?.velocity.x ?? 0) * .38, (bullet.body?.velocity.y ?? 0) * .38);
          }
          for (const e of frame.enemies) {
            if (!live(e) || e.isBoss) continue;
            e.sprite.setVelocity((e.sprite.body?.velocity.x ?? 0) * .45, (e.sprite.body?.velocity.y ?? 0) * .45);
          }
        });
        break;
      }
      default: return false;
    }

    ctx.cue(id);
    this.vfx.cast(id, from, targets, tier);
    this.update(ctx);
    return true;
  }

  /** Both reflections and companions use visible, target-bound magic bolts. */
  private bolt(ctx: CastContext, start: Point, target: Enemy, tint: number,
    damage: (frame: CastContext, e: Enemy, amount: number) => void, amount: number) {
    const from = copy(start), to = copy(target.sprite), id = target.id;
    const light = this.image("flash", 39, 23).setTint(tint).setPosition(from.x,from.y);
    const travel = clamp(distance(from,to) * .51, 112, 376);
    this.span(ctx.time, travel, [light], (frame, elapsed) => {
      const foe = frame.enemies.find(e => e.id === id && live(e));
      const at = foe?.sprite ?? to;
      const k = elapsed / travel;
      light.setPosition(from.x + (at.x - from.x) * k, from.y + (at.y - from.y) * k)
        .setRotation(angleTo(from,at));
      if (k >= 1 && foe) damage(frame, foe, amount);
    });
  }
}
