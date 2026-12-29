import type * as Phaser from "phaser";
import type { Rule } from "./campaign";

type Actor = Phaser.Physics.Arcade.Sprite;
type Ink = Phaser.GameObjects.Graphics;
type Point = { x: number; y: number };
type Zone = Point & { start: number };
type Strike = Zone & { kind: "rift" | "tempest"; horizontal: boolean; fired: boolean };
type Offset = { x: number; y: number; vx: number; vy: number };

export type WeatherContext = {
  player: Actor;
  time: number;
  enemies: Actor[];
  bullets: Actor[];
  obstacles?: readonly Point[];
  hurt: (amount: number) => void;
  heal: (amount: number) => void;
  cue: () => void;
};

const TAU = 2 * Math.PI;
const center = { x: 480, y: 320 };
const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
const apart = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const shift = (p: Point, a: number, range: number) => ({
  x: p.x + Math.cos(a) * range,
  y: p.y + Math.sin(a) * range,
});
const managed = new Set<Rule>(["rift", "surge", "thorns", "waltz", "frost", "greed", "tempest", "gust"]);
const hot = 0xff513e, gold = 0xffe696, blue = 0x58ecff, mint = 0x8affbd;

function halo(g: Ink, p: Point, radius: number, hue: number, opacity: number) {
  for (let i = 3; i > 0; i--) {
    g.fillStyle(hue, opacity * (4 - i) * .13).fillCircle(p.x, p.y, radius * i / 3);
  }
}

function line(g: Ink, a: Point, b: Point) {
  g.lineBetween(a.x, a.y, b.x, b.y);
}

function star(g: Ink, p: Point, radius: number, hue: number, alpha: number) {
  g.fillStyle(hue, alpha);
  for (let i = 0; i < 4; i++) {
    const tip = shift(p, TAU * i / 4, radius);
    const a = shift(p, TAU * (i + 1) / 4, radius * .24);
    const b = shift(p, TAU * (i - 1) / 4, radius * .24);
    g.fillTriangle(tip.x, tip.y, a.x, a.y, b.x, b.y);
  }
}

/** Uses only the active station clock. Environmental hits are coalesced and
 * applied last because a death can immediately clear and destroy this scene. */
export class Weather {
  private readonly active = new Set<Rule>();
  private ink?: Ink;
  private readonly pools: Point[] = [];
  private readonly wells: Point[] = [];
  private readonly briars: Zone[] = [];
  private readonly bolts: Strike[] = [];
  private readonly tracks = new Map<Actor, Offset>();
  private readonly slowed = new Map<Actor, Offset>();
  private obstacles: readonly Point[] = [];
  private initialized = false;
  private seed = 0;
  private rng = 1;
  private last = -1;
  private harmAt = 0;
  private quakeAt = 0;
  private boltAt = 0;
  private nextRow = false;
  private shardAt = 0;
  private shard?: Zone;
  private blessing?: Zone;
  private moveRate = 1;
  private chargeRate = 1;

  get speed(): number { return this.moveRate; }
  get recharge(): number { return this.chargeRate; }

  constructor(private readonly scene: Phaser.Scene, private readonly calm: () => boolean) {}

  enter(rules: Rule[], seed: number): void {
    this.clear();
    for (const rule of rules) if (managed.has(rule)) this.active.add(rule);
    if (!this.active.size) return;
    this.seed = seed >>> 0;
    this.rng = this.seed ^ 0x6d2b79f5;
    this.nextRow = (seed & 1) === 0;
    this.quakeAt = 2900;
    this.boltAt = this.active.has("rift") ? 6340 : 3600;
    this.shardAt = 5100;
    this.ink = this.scene.add.graphics().setDepth(12);
  }

  clear(): void {
    this.ink?.destroy();
    this.ink = undefined;
    this.active.clear();
    this.pools.length = this.wells.length = this.briars.length = this.bolts.length = 0;
    this.restore(this.tracks);
    this.restore(this.slowed);
    this.obstacles = [];
    this.shard = this.blessing = undefined;
    this.initialized = false;
    this.last = -1;
    this.harmAt = 0;
    this.moveRate = this.chargeRate = 1;
  }

  private random() {
    this.rng = (Math.imul(this.rng, 1664525) + 1013904223) >>> 0;
    return this.rng / 4294967296;
  }

  // A finite search and fixed source of randomness; a crowded room can omit a
  // bonus rather than risk placing one inside a rock or against the wall.
  private pick(gap: number): Point | undefined {
    for (let i = 0; i < 48; i++) {
      const p = { x: 147 + 666 * this.random(), y: 145 + 350 * this.random() };
      if (apart(p, center) < 113) continue;
      if (this.obstacles.some(r => apart(p, r) < gap + 45)) continue;
      if (this.wells.some(w => apart(p, w) < gap + 87)) continue;
      if (this.pools.some(w => apart(p, w) < gap + 78)) continue;
      if (this.briars.some(w => apart(p, w) < gap + 48)) continue;
      return p;
    }
  }

  private placeZones() {
    for (let i = 0; i < 2; i++) {
      if (this.active.has("surge")) {
        const p = this.pick(74);
        if (p) this.wells.push(p);
      }
      if (this.active.has("frost")) {
        const p = this.pick(65);
        if (p) this.pools.push(p);
      }
    }
    this.initialized = true;
  }

  fall(x: number, y: number, time: number): void {
    if (!this.active.has("thorns") || this.briars.length >= 5) return;
    const p = { x: clamp(x, 84, 876), y: clamp(y, 84, 556) };
    if (this.obstacles.some(o => apart(p, o) < 45)) return;
    if (this.briars.some(b => apart(p, b) < 84)) return;
    this.briars.push({ ...p, start: Math.max(1050, time) });
  }

  update(ctx: WeatherContext): void {
    const g = this.ink, t = ctx.time;
    if (!g || !ctx.player.active || t <= this.last) return;
    this.last = t;
    this.obstacles = ctx.obstacles ?? [];
    if (!this.initialized) this.placeZones();
    g.clear();
    this.moveRate = this.chargeRate = 1;
    const player = ctx.player;
    const visualTime = this.calm() ? 0 : t;
    if (this.active.has("gust")) this.wind(g, ctx);
    if (this.active.has("surge")) {
      for (const p of this.wells) {
        const inWell = apart(p, player) <= 74;
        if (inWell) this.chargeRate = 1.72;
        this.pool(g, p, 74, false, inWell, visualTime);
      }
    }
    if (this.active.has("frost")) {
      this.restore(this.slowed);
      for (const p of this.pools) {
        const inPool = apart(p, player) <= 65;
        if (inPool) this.moveRate = .75;
        this.pool(g, p, 65, true, inPool, visualTime);
      }
      for (const mob of ctx.enemies) {
        if (!mob.active || !mob.body || !this.pools.some(p => apart(p, mob) <= 65)) continue;
        this.adjust(this.slowed, mob, .54, 0, 0);
      }
    }
    if (this.active.has("greed")) this.starShard(g, ctx);
    if (this.ink !== g) return;
    let danger = false;
    if (this.active.has("waltz") && t > 850) danger = this.waltz(g, ctx);
    for (let i = this.briars.length - 1; i >= 0; i--) {
      const b = this.briars[i], age = t - b.start;
      if (age < 0) continue;
      if (age >= 3280) { this.briars.splice(i, 1); continue; }
      const up = age >= 1000 && age < 2980;
      this.thorns(g, b, age, up);
      if (up && apart(b, player) < 37) danger = true;
    }

    if (this.active.has("rift") && t >= this.quakeAt) {
      this.quakeAt = t + 7310;
      this.bolts.push({ x: player.x, y: player.y, kind: "rift", start: t, horizontal: false, fired: false });
    }
    if (this.active.has("tempest") && t >= this.boltAt) {
      this.boltAt = t + (this.active.has("rift") ? 7310 : 6820);
      this.bolts.push({ x: player.x, y: player.y, kind: "tempest", start: t, horizontal: this.nextRow, fired: false });
      this.nextRow = !this.nextRow;
    }
    let cue = false;
    for (let i = this.bolts.length - 1; i >= 0; i--) {
      const b = this.bolts[i], age = t - b.start;
      const duration = b.kind === "rift" ? 2000 : 1700;
      if (age >= duration + 330) { this.bolts.splice(i, 1); continue; }
      const charge = clamp(age / duration), fade = 1 - clamp((age - duration) / 330);
      const hit = b.kind === "rift"
        ? this.rift(g, b, player, charge, fade)
        : this.tempest(g, b, player, charge, fade);
      if (age >= duration && !b.fired) {
        b.fired = true;
        cue = true;
        if (hit) danger = true;
      }
    }
    if (cue) ctx.cue();
    if (danger && this.ink === g && t >= this.harmAt) {
      this.harmAt = t + 1170;
      ctx.hurt(1);
    }
  }

  // Physics retains bullet velocities while aiming AI usually overwrites them.
  // Reapply from the unmodified velocity only when nobody else changed it.
  private restore(cache: Map<Actor, Offset>) {
    for (const [obj, v] of cache) {
      if (!obj.active || !obj.body) continue;
      const now = obj.body.velocity;
      if (now.x === v.x && now.y === v.y) obj.setVelocity(v.vx, v.vy);
    }
    cache.clear();
  }

  private adjust(cache: Map<Actor, Offset>, s: Actor, scale: number, dx: number, dy: number) {
    const { x: vx, y: vy } = s.body!.velocity;
    const x = vx * scale + dx, y = vy * scale + dy;
    cache.set(s, { x, y, vx, vy });
    s.setVelocity(x, y);
  }

  private pool(g: Ink, p: Point, r: number, cold: boolean, inside: boolean, time: number) {
    const tint = cold ? 0xc9deff : blue;
    g.fillStyle(cold ? 0x9098f7 : 0x118de2, inside ? .36 : .23).fillCircle(p.x, p.y, r);
    halo(g, p, r, tint, inside ? .68 : .36);
    g.lineStyle(inside ? 3.4 : 2, tint, inside ? .95 : .72).strokeCircle(p.x, p.y, r);
    const pulse = Math.sin(time * .003 + p.y);
    const n = cold ? 6 : 4;
    for (let i = 0; i < n; i++) {
      const a = TAU * i / n - TAU / 4;
      const b = a + .18 * pulse;
      g.lineStyle(2, tint, .74).beginPath().arc(p.x, p.y, r - 7, b, b + TAU / n * .64).strokePath();
      star(g, shift(p, b, r - 7), 5, tint, .9);
      if (cold) {
        g.lineStyle(2.4, 0xf0fdff, .76);
        line(g, p, shift(p, a, 26));
        const node = shift(p, a, 13);
        for (const sign of [-1, 1]) line(g, node, shift(node, a + sign * .92, 12));
      }
    }
    if (!cold) {
      g.lineStyle(3, 0xafffff, .91);
      for (let i = 0; i < 3; i++) {
        g.beginPath();
        for (let j = -20; j <= 20; j += 4) {
          const y = p.y + (i - 1) * 9 + 3 * Math.sin(j * .15 + pulse);
          if (j === -20) g.moveTo(p.x + j, y);
          else g.lineTo(p.x + j, y);
        }
        g.strokePath();
      }
    }
    if (inside) {
      for (const sign of [-1, 1]) {
        const x = p.x + 40 * sign;
        for (let j = 0; j < 2; j++) {
          const y = p.y + (j ? -6 : 5) + 3 * pulse;
          g.lineStyle(3, 0xfff7ce, .89).beginPath()
            .moveTo(x - 6, y).lineTo(x, y + (cold ? 5 : -5)).lineTo(x + 6, y).strokePath();
        }
      }
    }
  }

  private starShard(g: Ink, ctx: WeatherContext) {
    const t = ctx.time;
    if (!this.shard && t >= this.shardAt) {
      const pos = this.pick(29);
      if (pos) this.shard = { ...pos, start: t };
      this.shardAt = t + (pos ? 14600 : 1800);
    }
    if (this.blessing) {
      const b = this.blessing, phase = clamp((t - b.start) / 640);
      g.lineStyle(3, mint, 1 - phase).strokeCircle(b.x, b.y, this.calm() ? 34 : 25 + 27 * phase);
      if (phase >= 1) this.blessing = undefined;
    }
    if (!this.shard) return;
    const p = this.shard, age = t - p.start;
    if (age > 9700) { this.shard = undefined; return; }
    const glint = this.calm() ? .5 : Math.sin(t * .004);
    halo(g, p, 44 + glint * 3, mint, .74);
    g.lineStyle(2, mint, .83).beginPath().arc(p.x, p.y, 26, -TAU / 4, TAU * (.75 - age / 9700)).strokePath();
    star(g, p, 20, gold, .98);
    g.fillStyle(0x0b513b, 1).fillCircle(p.x, p.y, 10);
    g.lineStyle(4, 0xe4ffcd, 1).lineBetween(p.x, p.y - 7, p.x, p.y + 7)
      .lineBetween(p.x - 7, p.y, p.x + 7, p.y);
    if (apart(p, ctx.player) < 32) {
      this.shard = undefined;
      this.blessing = { ...p, start: t };
      ctx.heal(1);
    }
  }

  private thorns(g: Ink, p: Point, age: number, up: boolean) {
    const ratio = clamp(age / 1000);
    const fade = 1 - clamp((age - 2980) / 300);
    const r = 37;
    g.fillStyle(0xae153b, (up ? .4 : .21) * fade).fillCircle(p.x, p.y, r);
    g.lineStyle(2, hot, .85 * fade).strokeCircle(p.x, p.y, r);
    g.lineStyle(3, up ? 0xff6849 : gold, fade).beginPath()
      .arc(p.x, p.y, r, -TAU / 4, TAU * (ratio - .25)).strokePath();
    for (let i = 0; i < 7; i++) {
      const a = i * TAU / 7;
      const root = shift(p, a, 17), left = shift(p, a - .29, 24), right = shift(p, a + .28, 24);
      const tip = shift(p, a + .29, up ? 33 : 23);
      g.fillStyle(0x481530, .89 * fade).fillTriangle(left.x, left.y, right.x, right.y, root.x, root.y);
      g.fillStyle(up ? 0xff9373 : 0xa46c73, fade).fillTriangle(root.x, root.y, tip.x, tip.y, right.x, right.y);
      g.lineStyle(2.6, 0x73ab68, fade);
      line(g, root, shift(p, a - .86, 17));
    }
    if (up) {
      g.lineStyle(3.2, 0xffdfad, fade).lineBetween(p.x - 5, p.y - 5, p.x + 5, p.y + 5)
        .lineBetween(p.x + 5, p.y - 5, p.x - 5, p.y + 5);
    }
  }

  private waltz(g: Ink, ctx: WeatherContext): boolean {
    const age = ctx.time - 850;
    const sign = this.seed & 1 ? 1 : -1;
    const phase = this.seed % 29 * TAU / 29 + sign * Math.max(0, age - 1180) * .00057;
    const rx = 273, ry = 161;
    g.lineStyle(1.6, 0xffaa61, .37).strokeEllipse(480, 320, rx * 2, ry * 2, 64);
    const orbit = (a: number) => ({ x: 480 + rx * Math.cos(a), y: 320 + ry * Math.sin(a) });
    let danger = false;
    for (const a of [phase, phase + Math.PI]) {
      const p = orbit(a);
      const buried = this.obstacles.some(o => apart(p, o) < 45);
      const dim = buried ? .21 : age < 1180 ? .62 : 1;
      if (!this.calm()) {
        for (let i = 0; i < 6; i++) {
          const point = orbit(a - sign * (.08 + .05 * i));
          g.fillStyle(0xff713a, (6 - i) * .09 * dim).fillCircle(point.x, point.y, 11 - i);
        }
      }
      const forward = orbit(a + sign * .26);
      const heading = Math.atan2(forward.y - p.y, forward.x - p.x);
      g.lineStyle(3, gold, dim);
      for (const d of [-1, 1]) line(g, forward, shift(forward, heading + Math.PI + .66 * d, 10));
      if (buried) continue;
      halo(g, p, 45, hot, dim);
      g.lineStyle(2.2, hot, dim).strokeCircle(p.x, p.y, 25);
      g.fillStyle(0xfd6d24, dim).fillCircle(p.x, p.y, 13);
      star(g, p, 20, gold, dim);
      g.fillStyle(0xffffed, dim).fillCircle(p.x, p.y, 6);
      if (age >= 1180 && apart(p, ctx.player) < 25) danger = true;
    }
    return danger;
  }

  private rift(g: Ink, p: Point, player: Point, charge: number, fade: number): boolean {
    const r = 63, { x, y } = p;
    const armed = charge >= 1;
    g.fillStyle(hot, (armed ? .58 : .1 + .2 * charge) * fade).fillCircle(x, y, r);
    g.lineStyle(3.4, hot, fade).strokeCircle(x, y, r);
    g.lineStyle(3.4, gold, fade).beginPath().arc(x, y, r, -TAU / 4, TAU * (charge - .25)).strokePath();
    g.lineStyle(1.5, 0xff8f61, fade * .85).strokeCircle(x, y, r - 7);
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + (this.calm() ? 0 : .83 * charge);
      const tip = shift(p, a, armed ? 55 : 39), b = shift(p, a - .11, 51), c = shift(p, a + .11, 51);
      g.fillStyle(armed ? gold : hot, fade).fillTriangle(tip.x, tip.y, b.x, b.y, c.x, c.y);
    }
    halo(g, p, 44, armed ? gold : hot, fade);
    star(g, p, armed ? 53 : 17, 0xfff5bd, fade);
    if (!this.calm()) {
      const head = shift(p, -1.02, (1 - charge) * 178);
      const tail = shift(head, -1.02, 49);
      g.lineStyle(5, 0xff823c, (.19 + .33 * charge) * fade);
      line(g, head, tail);
      halo(g, head, 19, 0xff7828, fade);
      star(g, head, 11, gold, fade);
    }
    return apart(p, player) < r;
  }

  private tempest(g: Ink, mark: Strike, player: Point, charge: number, fade: number): boolean {
    const half = 36;
    const row = mark.horizontal;
    const axis = row ? mark.y : mark.x, long = row ? 840 : 520;
    const pos = (u: number, v = 0) =>
      row ? { x: 60 + u * long, y: axis + v } : { x: axis + v, y: 60 + u * long };
    const fired = charge === 1;
    const glint = this.calm() ? 1 : .79 + .21 * Math.cos(TAU * charge * 4);
    g.lineStyle(half * 2, fired ? 0xc7adff : 0xe54a90, fade * (fired ? .47 : .21));
    line(g, pos(0), pos(1));
    for (const offset of [-half, half]) {
      g.lineStyle(4, hot, fade * glint);
      line(g, pos(0, offset), pos(1, offset));
      g.lineStyle(3.6, gold, fade);
      line(g, pos(0, offset), pos(charge, offset));
    }
    for (let i = 0; i < 8; i++) {
      const a = pos((i + .5) / 8);
      const { x, y } = a;
      g.fillStyle(gold, fade * glint).fillTriangle(x, y - 15, x - 8, y + 2, x + 4, y + 2);
      g.fillTriangle(x + 2, y + 15, x + 9, y - 3, x - 4, y - 3);
    }
    if (fired) {
      for (let i = 0; i < 24; i++) {
        const a = pos(i / 24, 19 * Math.sin(i * 15)), b = pos((i + 1) / 24, 19 * Math.sin((i + 1) * 15));
        g.lineStyle(12, 0xd17cff, fade * .69);
        line(g, a, b);
        g.lineStyle(4, 0xf6ffff, fade);
        line(g, a, b);
      }
    }
    return Math.abs((row ? player.y : player.x) - axis) < half;
  }

  private wind(g: Ink, ctx: WeatherContext) {
    this.restore(this.tracks);
    const t = ctx.time - 1200;
    if (t < 0) return;
    const cycle = 4920, local = t % cycle;
    const heading = ((this.seed + Math.floor(t / cycle)) % 4) * TAU / 4;
    if (local > 2780) return;
    const power = Math.sin(clamp((local - 820) / 1960) * Math.PI);
    if (power > .001) {
      const x = power * Math.cos(heading), y = power * Math.sin(heading);
      const v = ctx.player.body?.velocity;
      if (v && Math.hypot(v.x, v.y) < 400) this.adjust(this.tracks, ctx.player, 1, x * 42, y * 42);
      for (const bullet of ctx.bullets) {
        if (!bullet.active || !bullet.body) continue;
        this.adjust(this.tracks, bullet, 1, x * 55, y * 55);
      }
    }
    // Eight hundred milliseconds of directional chevrons before the first push.
    const calm = this.calm();
    const alpha = local < 820 ? .53 : .22 + power * .43;
    for (let i = 0; i < 12; i++) {
      const start = { x: 169 + (i * 131) % 614, y: 142 + (i * 61) % 349 };
      const step = calm ? 0 : ((local * .13 + i * 22) % 96) - 48;
      const tip = shift(start, heading, step);
      g.lineStyle(2.1, 0xddfeff, alpha * .55);
      line(g, tip, shift(tip, heading, -46));
      g.lineStyle(2.7, blue, alpha);
      for (const d of [-1,1]) line(g, tip, shift(tip, heading + Math.PI + d * .61, 11));
    }
  }
}
