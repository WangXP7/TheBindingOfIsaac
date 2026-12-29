import type * as Phaser from "phaser";

type Body = Phaser.Physics.Arcade.Sprite;
type Paint = Phaser.GameObjects.Graphics;
type Point = { x: number; y: number };

export type Foe = {
  id: string;
  kind: string;
  sprite: Body;
  hp: number;
  maxHp: number;
  alive: boolean;
  isBoss: boolean;
  phase: number;
};

export type FoeContext = {
  player: Body;
  time: number;
  boss: number;
  level: number;
  fire: (x: number, y: number, dx: number, dy: number, speed: number, damage: number) => void;
  hurt: (n: number) => void;
  summon: (x: number, y: number) => void;
  cue: (effect: "charge" | "ring" | "summon") => void;
};

type Payload =
  | { type: "dash"; range: number; angle: number; duration: number; width: number }
  | { type: "burst"; angles: number[]; speed: number }
  | { type: "disc"; radius: number; web?: boolean }
  | { type: "beam"; angle: number; width: number }
  | { type: "spawn" };

interface Mark {
  center: Point;
  payload: Payload;
  start: number;
  due: number;
  resolved: boolean;
}

interface Brain {
  foe: Foe;
  previous: number;
  clock: number;
  castAt: number;
  recoverUntil: number;
  sequence: number;
  marks: Mark[];
  called: boolean;
}

const TAU = 2 * Math.PI;
const hues = [0xffb438, 0x4eedff, 0xff582a, 0xf59bff];
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const inside = (p: Point, pad = 0) => ({
  x: clamp(p.x, 75 + pad, 885 - pad),
  y: clamp(p.y, 75 + pad, 565 - pad),
});
const point = (p: Point, angle: number, length: number) => ({
  x: p.x + length * Math.cos(angle),
  y: p.y + length * Math.sin(angle),
});
const fan = (aim: number, count: number, gap: number) =>
  Array.from({ length: count }, (_, n) => aim + (n - (count - 1) / 2) * gap);
const alive = (e: Foe) => e.alive && e.hp > 0 && e.sprite.active;
const copy = ({ x, y }: Point) => ({ x, y });
const side = (phase: number) => (Math.floor(phase) % 2 ? -1 : 1);

// Clip a telegraph on the inside edge of the room rather than over the UI.
function reach(p: Point, angle: number, inset: number) {
  const dx = Math.cos(angle), dy = Math.sin(angle);
  const w = Math.abs(dx) < .0001 ? Infinity : ((dx > 0 ? 900 - inset : 60 + inset) - p.x) / dx;
  const h = Math.abs(dy) < .0001 ? Infinity : ((dy > 0 ? 580 - inset : 60 + inset) - p.y) / dy;
  return Math.max(0, Math.min(w, h));
}

/**
 * Marks are simultaneously the wind-up, collision geometry and short afterglow.
 * No delayed callbacks can outlive a monster or follow the player through a door.
 * A skipped tick (freeze) also stops the owner’s clock and each of its marks.
 */
export class FoeDirector {
  private readonly brains = new Map<string, Brain>();
  private ink?: Paint;
  private cueAt = 0;
  private damageAt = 0;
  private lastTick = -1;
  private previousTick = -1;

  constructor(private readonly scene: Phaser.Scene, private readonly calm: () => boolean) {}

  tick(enemy: Foe, ctx: FoeContext): void {
    if (!alive(enemy)) return;
    if (ctx.time !== this.lastTick) {
      this.previousTick = this.lastTick;
      this.lastTick = ctx.time;
    }
    let brain = this.brains.get(enemy.id);
    if (!brain || brain.foe !== enemy) {
      const stagger = Math.floor(Math.abs(Math.sin(enemy.phase * 23.7 + enemy.id.length)) * 760);
      brain = {
        foe: enemy, previous: ctx.time, clock: 0,
        castAt: enemy.isBoss ? 980 : 540 + stagger,
        recoverUntil: 0, sequence: 0, marks: [], called: false,
      };
      this.brains.set(enemy.id, brain);
    }
    const b = brain;
    if (b.previous === this.previousTick) b.clock += clamp(ctx.time - b.previous, 0, 80);
    b.previous = ctx.time;
    const s = enemy.sprite;
    if (b.clock >= b.castAt) this.plan(b, ctx);

    // Physical movement is independent of the warning clocks; no instant teleports.
    let charging = false;
    for (let i = b.marks.length - 1; i >= 0; i--) {
      const mark = b.marks[i];
      const since = b.clock - mark.due;
      if (since < 0) continue;
      if (!mark.resolved) {
        mark.resolved = true;
        this.release(mark, ctx);
        if (!ctx.player.active) return;
      }
      const task = mark.payload;
      if (task.type === "dash" && since < task.duration) {
        const speed = task.range * 1000 / task.duration;
        s.setVelocity(Math.cos(task.angle) * speed, Math.sin(task.angle) * speed);
        charging = true;
      } else if (since > 210 || task.type === "dash") b.marks.splice(i, 1);
    }
    if (!charging) {
      if (b.clock < b.recoverUntil) s.setVelocity(0, 0);
      else this.patrol(b, ctx);
    }
  }

  field(ctx: FoeContext): void {
    // Track the frame boundary even if every enemy is frozen.
    if (ctx.time !== this.lastTick) {
      this.previousTick = this.lastTick;
      this.lastTick = ctx.time;
    }
    this.ink?.clear();
    for (const [id, b] of this.brains) {
      if (!alive(b.foe)) {
        this.brains.delete(id);
        continue;
      }
      if (!b.marks.length) continue;
      const g = this.ink ??= this.scene.add.graphics().setDepth(18);
      const color = b.foe.isBoss ? hues[ctx.boss & 3] : 0xff7549;
      for (const mark of b.marks) {
        if (b.clock >= mark.start) this.paint(g, mark, b.clock, color, b.foe.isBoss);
      }
    }
  }

  clear(): void {
    this.brains.clear();
    this.ink?.destroy();
    this.ink = undefined;
    this.cueAt = this.damageAt = 0;
    this.lastTick = this.previousTick = -1;
  }

  private patrol(b: Brain, ctx: FoeContext): void {
    const { sprite: s, phase, kind, isBoss } = b.foe;
    const dx = ctx.player.x - s.x, dy = ctx.player.y - s.y;
    const d = Math.max(1, Math.hypot(dx, dy));
    const sway = Math.sin(b.clock / 475 + phase);
    const drift = side(phase) * (b.sequence % 2 ? -1 : 1);
    let speed = 52, strafe = 0;
    if (!isBoss) {
      switch (kind) {
        case "warden": speed = d > 120 ? 68 : 32; strafe = 16 * sway; break;
        case "witch": speed = clamp((d - 247) * .53, -57, 69); strafe = 53 * drift; break;
        case "spider": speed = 75 + 32 * Math.sin(b.clock / 138); strafe = sway * 90; break;
        case "drake": speed = clamp((d - 165) * .61, -60, 86); strafe = drift * 93; break;
      }
    } else if (ctx.boss === 1) {
      speed = clamp((d - 200) * .32, -68, 75);
      strafe = drift * 79 + 24 * sway;
    } else if (ctx.boss === 2) {
      speed = d > 193 ? 92 : -41;
      strafe = 60 * sway;
    } else if (ctx.boss === 3) {
      speed = 38 * sway;
      strafe = drift * 81;
    }
    // At walls and rocks slide out instead of holding a diagonal indefinitely.
    const body = s.body;
    let x = (dx * speed - dy * strafe) / d, y = (dy * speed + dx * strafe) / d;
    const edge = isBoss ? 115 : 95;
    if (s.x < edge || s.x > 960 - edge) x = s.x < 480 ? 80 : -80;
    if (s.y < edge || s.y > 640 - edge) y = s.y < 320 ? 80 : -80;
    if (body?.blocked.left || body?.blocked.right) y = Math.sign(y || drift) * 75;
    if (body?.blocked.up || body?.blocked.down) x = Math.sign(x || drift) * 75;
    s.setVelocity(x, y);
  }

  private plan(b: Brain, ctx: FoeContext): void {
    const e = b.foe, s = e.sprite;
    const here = copy(s), there = copy(ctx.player);
    const turn = b.sequence++;
    const aim = Math.atan2(there.y - s.y, there.x - s.x);
    const level = clamp(ctx.level - 1, 0, 5);
    const enraged = e.isBoss && e.hp <= e.maxHp * .5;
    let last = b.clock, cooldown = 1480, cue: Parameters<FoeContext["cue"]>[0] = "ring";
    const queue = (center: Point, task: Payload, warning: number, delay = 0) => {
      const start = b.clock + delay, due = start + warning;
      b.marks.push({ center, payload: task, start, due, resolved: false });
      last = Math.max(last, due + (task.type === "dash" ? task.duration : 0));
    };
    const volley = (angles: number[], speed: number, warning: number, delay = 0) =>
      queue(here, { type: "burst", angles, speed }, warning, delay);
    const charge = (distance: number, speed: number, width: number, warning: number) => {
      const range = Math.min(distance, reach(here, aim, width - 13));
      if (range < 57) {
        volley(fan(aim, 3, .48), 157, warning);
        return;
      }
      cue = "charge";
      queue(here, { type: "dash", range, angle: aim, width, duration: 1000 * range / speed }, warning);
    };
    const blast = (target: Point, radius: number, warning: number, delay = 0, web = false) =>
      queue(inside(target), { type: "disc", radius, web }, warning, delay);

    if (!e.isBoss) {
      switch (e.kind) {
        case "warden":
          charge(178, 274, 37, 755);
          cooldown = 1880;
          break;
        case "witch":
          if (turn % 2 === 0) blast(there, 51, 1100);
          else volley(fan(aim, 3, .42), 164 + level * 4, 625);
          cooldown = 1730;
          break;
        case "spider":
          blast(point(there, aim, 21), 48, 1050, 0, true);
          cooldown = 1920;
          break;
        case "drake":
          volley(fan(aim, 3, .32), 177 + level * 4, 745);
          cooldown = 1580;
          break;
      }
    } else {
      const attack = turn % 3;
      switch (ctx.boss & 3) {
        case 0: { // Colossus: adjacent stone fists, a shield ram, then a ground quake.
          if (attack === 0) {
            blast(there, 65, 1060);
            const flank = aim + Math.PI / 2;
            blast(point(there, flank, 121), 59, 980, 325);
            if (enraged) blast(point(there, flank, -121), 59, 980, 325);
          } else if (attack === 1) {
            charge(enraged ? 311 : 257, 343, 54, 875);
          } else {
            const step = TAU / (enraged ? 12 : 9);
            volley(fan(aim, enraged ? 12 : 9, step), 148 + level * 4, 840);
          }
          break;
        }
        case 1: { // Serpent: alternating currents from opposite coasts, with a wide lane.
          if (attack === 1) {
            const bearing = turn % 2 ? .38 : -.38;
            volley(fan(aim - bearing, 4, .27), 178, 715);
            volley(fan(aim + bearing, 4, .27), 161, 650, 560);
          } else {
            const fromLeft = attack === 0;
            const gap = clamp(Math.round((there.y - 108) / 62) + (fromLeft ? 1 : -1), 1, 6);
            for (let k = 0; k < 8; k++) {
              if (k === gap || (!enraged && k === gap + 1)) continue;
              const edge = { x: fromLeft ? 76 : 884, y: 108 + k * 62 };
              queue(edge, { type: "burst", angles: [fromLeft ? 0 : Math.PI], speed: 166 + level * 4 }, 1030);
            }
          }
          cooldown = 1980;
          break;
        }
        case 2: { // Wyrm: spread fire, a row of delayed embers and a diving strike.
          if (attack === 0) {
            volley(fan(aim, enraged ? 7 : 5, .285), 218, 840);
          } else if (attack === 1) {
            for (let i = -1; i <= 1; i++) {
              blast(point(there, aim, i * 112), 58, 970, 295 * (i + 1));
            }
          } else charge(328, 401, 54, 900);
          break;
        }
        case 3: { // Seraph: crossed blades, a wheel of light and a single escort.
          if (attack === 0) {
            const angle = turn % 2 ? Math.PI / 4 : 0;
            for (const axis of [angle, angle + Math.PI / 2]) {
              queue(there, { type: "beam", angle: axis, width: 33 }, 1210);
            }
          } else if (attack === 1) {
            const n = enraged ? 14 : 11;
            volley(fan(aim + TAU / n, n, TAU / n), 167 + level * 4, 840);
          } else if (!b.called) {
            b.called = true;
            cue = "summon";
            queue(inside(point(here, aim + Math.PI, 133), 35), { type: "spawn" }, 1170);
          } else {
            blast(there, 63, 1060);
            blast(here, 102, 1110, 135);
          }
          break;
        }
      }
    }
    if (e.isBoss || (e.kind === "warden" && ctx.time > this.cueAt)) {
      ctx.cue(cue);
      this.cueAt = ctx.time + 980;
    }
    b.recoverUntil = last + (e.isBoss ? 495 : 285);
    b.castAt = last + cooldown - (enraged ? 175 : 0) - level * 28;
  }

  private release(mark: Mark, ctx: FoeContext): void {
    const p = mark.payload, at = mark.center;
    if (p.type === "burst") {
      for (const angle of p.angles) {
        ctx.fire(at.x, at.y, Math.cos(angle), Math.sin(angle), p.speed, 1);
      }
      return;
    }
    const dx = ctx.player.x - at.x, dy = ctx.player.y - at.y;
    if (p.type === "spawn") {
      if (Math.hypot(dx, dy) > 119) ctx.summon(at.x, at.y);
      return;
    }
    const hit = p.type === "disc"
      ? Math.hypot(dx, dy) < p.radius
      : p.type === "beam" && Math.abs(Math.sin(p.angle) * dx - Math.cos(p.angle) * dy) < p.width;
    if (hit && ctx.time >= this.damageAt) {
      // Crossed beams or overlapping fists should not charge two hearts.
      this.damageAt = ctx.time + 840;
      ctx.hurt(1);
    }
  }

  private paint(g: Paint, mark: Mark, now: number, color: number, isBoss: boolean): void {
    const p = mark.payload, at = mark.center;
    const windup = clamp((now - mark.start) / (mark.due - mark.start), 0, 1);
    const fade = mark.resolved ? clamp(1 - (now - mark.due) / 210, 0, 1) : 1;
    const calm = this.calm(), heat = mark.resolved ? .6 : .12 + .12 * windup;
    const warn = 0xff4a46, ice = 0xffe2af;
    if (fade === 0) return;
    if (p.type === "disc" || p.type === "spawn") {
      const { x, y } = at;
      const size = p.type === "disc" ? p.radius : 39;
      const tint = p.type === "spawn" ? 0xda91ff : warn;
      g.fillStyle(tint, heat * fade).fillCircle(x, y, size);
      g.lineStyle(4, tint, .94 * fade).strokeCircle(x, y, size);
      g.lineStyle(1.5, ice, .58 * fade).strokeCircle(x, y, size - 6);
      g.lineStyle(4, ice, .96 * fade).beginPath();
      g.arc(x, y, size, -TAU / 4, TAU * (windup - .25), false).strokePath();
      const web = p.type === "disc" && p.web;
      if (web) {
        const r = size - 8;
        g.lineStyle(1.5, 0xb2ff88, .68 * fade);
        for (let i = 0; i < 8; i++) {
          const a = i * TAU / 8;
          const outer = point(at, a, r);
          g.lineBetween(x, y, outer.x, outer.y);
          for (const t of [.39, .69]) {
            const from = point(at, a, r * t), to = point(at, a + TAU / 8, r * t);
            g.lineBetween(from.x, from.y, to.x, to.y);
          }
        }
      } else {
        for (let i = 0; i < 4; i++) {
          const a = TAU * i / 4 + (calm ? 0 : windup * .37);
          const outer = point(at, a, size - 3), inner = point(at, a, size - 17);
          g.lineStyle(4, color, fade).lineBetween(outer.x, outer.y, inner.x, inner.y);
        }
        g.fillStyle(ice, fade).fillTriangle(x - 4, y - 10, x + 4, y - 10, x, y + 3);
        g.fillCircle(x, y + 8, 2.4);
      }
      return;
    }
    if (p.type === "burst") {
      if (mark.resolved) return;
      const coast = p.angles.length === 1;
      for (const a of p.angles) {
        // Leave the first marker outside the 180px titan silhouette.
        const length = Math.min(coast ? 257 : isBoss ? 181 : 128, reach(at, a, 2));
        if (length < 36) continue;
        const front = point(at, a, 16), end = point(at, a, length);
        g.lineStyle(coast ? 4 : 3, color, .64).lineBetween(front.x, front.y, end.x, end.y);
        const d = coast ? 30 : isBoss ? 93 : 58;
        for (let k = d; k + 18 < length; k += coast ? 75 : isBoss ? 46 : 40) {
          this.arrow(g, point(at, a, k + (calm ? 0 : windup * 7)), a, 11, .8 + .2 * windup);
        }
        if (coast) {
          g.lineStyle(3, warn, .9).strokeCircle(front.x, front.y, 12);
          g.fillStyle(color, .42 + windup * .52).fillCircle(front.x, front.y, 7);
        }
      }
      return;
    }
    const beam = p.type === "beam";
    const start = beam ? point(at, p.angle + Math.PI, reach(at, p.angle + Math.PI, 0)) : at;
    const end = point(at, p.angle, beam ? reach(at, p.angle, 0) : p.range);
    g.lineStyle(p.width * 2, warn, heat * fade).lineBetween(start.x, start.y, end.x, end.y);
    for (const sign of [-1, 1]) {
      const edge = p.angle + Math.PI / 2;
      const a = point(start, edge, p.width * sign), z = point(end, edge, p.width * sign);
      g.lineStyle(3.6, warn, .96 * fade).lineBetween(a.x, a.y, z.x, z.y);
      const v = point(a, p.angle, windup * Math.hypot(end.x - start.x, end.y - start.y));
      g.lineStyle(2.4, ice, fade).lineBetween(a.x, a.y, v.x, v.y);
    }
    if (beam) {
      g.lineStyle(mark.resolved ? 10 : 2, color, fade).lineBetween(start.x, start.y, end.x, end.y);
    } else {
      const shift = calm ? 0 : 23 * windup;
      for (let i = 43 + shift; i <= p.range; i += 40) {
        this.arrow(g, point(at, p.angle, i), p.angle, 14, fade);
      }
    }
  }

  private arrow(g: Paint, at: Point, angle: number, size: number, alpha: number): void {
    const tip = point(at, angle, size);
    g.lineStyle(4, 0xffba75, alpha);
    for (const sign of [-1, 1]) {
      const tail = point(at, angle + sign * TAU / 4, size * .74);
      g.lineBetween(tip.x, tip.y, tail.x, tail.y);
    }
  }
}
