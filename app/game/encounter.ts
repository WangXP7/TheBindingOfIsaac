import { objectives, type Station } from "./campaign";
import type { EnemyKind } from "./types";

type Point = { x: number; y: number };
export type Role = "mob" | "runner" | "mark" | "pylon" | "boss";
export type EncounterEnemy = Point & { id: string; role?: Role; alive: boolean };
export type EncounterContext = {
  player: Point;
  enemies: EncounterEnemy[];
  spawn: (kind: EnemyKind, x: number, y: number, role: Role) => string;
  hurt: (amount: number) => void;
  fire: (x: number, y: number, dx: number, dy: number, speed: number) => void;
  pulse: (x: number, y: number, hex: number) => void;
  remove: (id: string) => void;
};
export type Marker = Point & {
  type: "beacon" | "rune" | "zone" | "seed" | "home" | "mark" | "boat" |
    "waypoint" | "meteor" | "pylon" | "soul" | "moon" | "gate";
  radius: number;
  active: boolean;
  progress: number;
  label: string;
};
export type EncounterSnapshot = {
  title: string;
  detail: string;
  progress: number;
  total: number;
  markers: Marker[];
  outcome: "playing" | "won" | "lost";
  time: number;
  remaining: number;
};

const center = { x: 480, y: 320 };
const gold = 0xffce6e, blue = 0x6de5ff, red = 0xff685b;
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(n, hi));
const mix = (a: Point, b: Point, t: number): Point =>
  ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
const points = (list: number[][]): Point[] => list.map(([x, y]) => ({ x, y }));
function lineDistance(p: Point, a: Point, b: Point) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1);
  return distance(p, mix(a, b, clamp(t, 0, 1)));
}

// Twelve approaches around the perimeter. Each contract chooses a starting
// point, handedness and stride; the same route also carves the rock layout.
const rim = points([
  [155, 146], [310, 135], [480, 132], [650, 135], [805, 146], [822, 320],
  [805, 494], [650, 505], [480, 508], [310, 505], [155, 494], [138, 320],
]);
const fronts = rim.map(p => ({
  x: clamp(center.x + (p.x - center.x) * 1.15, 100, 860),
  y: clamp(center.y + (p.y - center.y) * 1.18, 100, 540),
}));
const formations = [
  [[315, 225], [645, 225], [315, 415], [645, 415]],
  [[275, 200], [440, 430], [625, 260], [725, 415]],
  [[320, 320], [640, 320], [480, 185], [480, 455]],
  [[230, 335], [345, 220], [615, 420], [730, 305]],
  [[280, 210], [282, 430], [615, 210], [715, 320], [615, 430]],
  [[245, 220], [405, 205], [555, 435], [715, 420]],
  [[295, 315], [390, 450], [570, 450], [665, 315], [480, 180]],
  [[265, 250], [385, 410], [575, 230], [695, 390]],
  [[360, 215], [600, 215], [360, 425], [600, 425], [760, 320]],
  [[290, 195], [450, 185], [610, 235], [335, 400], [620, 440]],
  [[295, 260], [295, 415], [665, 225], [665, 380]],
  [[225, 360], [380, 200], [545, 450], [730, 285]],
];

function course(s: Station) {
  const stride = s.formation % 2 ? 5 : -5;
  const origin = (s.formation + s.layout * 3) % 12;
  const sequence = (count: number, step = stride, ring = rim) =>
    Array.from({ length: count }, (_, i) => ring[(origin + step * i + count * 12) % 12]);
  switch (s.goal) {
    case "beacon": return sequence(4, 3, fronts);
    case "runes": return sequence(12 + s.quota);
    case "capture": return sequence(4 + Math.floor(s.tier / 2));
    case "courier": return sequence(7 + s.quota);
    case "siege": {
      const n = 4 + Math.floor(s.tier / 2);
      return Array.from({ length: n }, (_, i) => rim[(origin + Math.round(12 * i / n)) % 12]);
    }
    case "escort": return [center, ...sequence(8 + Math.floor(s.tier / 2))];
    case "eclipse": {
      // Vary the chord length instead of repeating a four-corner orbit.
      const steps = [3, 2, 3, 3, 2, 4, 2];
      let cursor = origin;
      return [center, ...Array.from({ length: Math.floor(s.time / 3.6) }, (_, i) => {
        const p = rim[cursor];
        const stride = steps[(i + s.stage) % steps.length];
        cursor = (cursor + (s.formation % 2 ? stride : -stride) + rim.length) % rim.length;
        return p;
      })];
    }
    default: return [];
  }
}

export function rocksFor(s: Station): Point[] {
  // Keep the whole firing arc open, not just the runners' centerlines.
  if (s.goal === "beacon") return [];
  const route = course(s);
  const radial = s.goal === "courier";
  const linked = s.goal !== "siege";
  const gap = s.goal === "eclipse" ? 65 : 74;
  const pointGap = s.goal === "siege" ? 110 : s.goal === "capture" ? 103 : s.goal === "eclipse" ? 65 : 79;
  // Enough clearance for the player's circle plus a 62x52 static body, even
  // on diagonals. Filtering, rather than moving a goal, keeps previews exact.
  const clear = (p: Point) => route.every((b, i) =>
    distance(p, b) > pointGap &&
    (!linked || lineDistance(p, radial ? center : route[i - 1] ?? center, b) > gap));
  const result = points(formations[s.layout]).filter(clear);
  if (result.length < 2) {
    const edge = [[145, 236], [815, 404], [815, 236], [145, 404]];
    const rotated = edge.slice(s.layout % 4).concat(edge.slice(0, s.layout % 4));
    for (const list of [...formations, rotated]) {
      for (const p of points(list)) {
        if (clear(p) && result.every(q => distance(p, q) > 126)) result.push(p);
        if (result.length >= 2) return result;
      }
    }
    // Long capture or moon routes cross every preset. Search for a free pair of
    // pockets instead of sacrificing route clearance or the central spawn.
    const pockets: Point[] = [];
    for (let x = 135; x <= 825; x += 12) {
      for (let y = 120; y <= 520; y += 12) {
        const p = { x, y };
        if (distance(p, center) <= 117 || !clear(p)) continue;
        const partner = result.concat(pockets).find(q => distance(p, q) > 126);
        if (partner) return [partner, p];
        pockets.push(p);
      }
    }
  }
  return result;
}

type TimedPoint = Point & { at: number };
type Arrival = { point: Point; kind: EnemyKind; role: Role; due: number };
const warmup = 950;
const soulLife = 8300;

/** Pure gameplay clock: updating is the only source of time or side effects.
 * Spawn warnings count as reserved enemies, so a room cannot finish before
 * the last gate opens. The engine's live list remains authoritative for adds. */
export class Encounter {
  private readonly route: Point[];
  private readonly rocks: Point[];
  private readonly timed: boolean;
  private readonly total: number;
  private readonly pathLength: number;
  private elapsed = 0;
  private result: EncounterSnapshot["outcome"] = "playing";
  private progress = 0;
  private detail: string;
  private markers: Marker[] = [];
  private gates: Arrival[] = [];
  private souls: TimedPoint[] = [];
  private impacts: TimedPoint[] = [];
  private serial = 0;
  private attack = 0;
  private nextAttack = 0;
  private nextSpawn = 0;
  private nextStorm = 0;
  private segment = 1;
  private traveled = 0;
  private light = { ...center };
  private exposure = 0;
  private beaconHP = 5;
  private carrying = false;
  private charge = 0;
  private round = 0;
  private readonly tracked = new Map<string, Role>();

  constructor(private readonly station: Station) {
    const s = station;
    this.route = course(s);
    this.rocks = rocksFor(s);
    this.detail = objectives[s.goal][1];
    if (s.goal === "dodge") this.nextAttack = warmup;
    this.timed = ["beacon", "dodge", "eclipse"].includes(s.goal);
    this.pathLength = this.route.reduce((n, p, i) =>
      i === 0 ? 0 : n + distance(p, this.route[i - 1]), 0);
    switch (s.goal) {
      case "beacon": case "dodge": case "eclipse": this.total = s.time; break;
      case "purge": case "hunt": this.total = 5 + Math.floor(s.tier / 2); break;
      case "escort": this.total = 100; break;
      case "harvest": this.total = 18 + s.tier * 2; break;
      case "duel": this.total = 1; break;
      default: this.total = this.route.length;
    }
  }

  snapshot(): EncounterSnapshot {
    return {
      title: objectives[this.station.goal][0],
      detail: this.detail,
      progress: this.progress,
      total: this.total,
      markers: this.markers.map(m => ({ ...m })),
      outcome: this.result,
      time: this.elapsed,
      remaining: this.timed ? Math.max(0, this.total * 1000 - this.elapsed) : 0,
    };
  }

  fall(enemy: EncounterEnemy): void {
    if (this.result !== "playing") return;
    const role = this.tracked.get(enemy.id);
    if (!role) return;
    this.tracked.delete(enemy.id);
    if (role === "mark" || role === "pylon" || role === "boss") {
      this.progress++;
    } else if (this.station.goal === "harvest") {
      // A dash can put a dying flyer over a cliff or a stone. Move only the
      // dropped soul into touch range, leaving the enemy's corpse untouched.
      const p = { x: clamp(enemy.x, 98, 862), y: clamp(enemy.y, 98, 542) };
      for (const r of this.rocks) {
        if (distance(p, r) < 58) p.x = r.x + (p.x < r.x ? -65 : 65);
      }
      this.souls.push({ ...p, at: this.elapsed });
    }
  }

  update(ctx: EncounterContext, dtMs: number): void {
    if (this.result !== "playing" || !Number.isFinite(dtMs) || dtMs < 0) return;
    const dt = this.timed ? Math.min(dtMs, this.total * 1000 - this.elapsed) : dtMs;
    this.elapsed += dt;
    this.markers = [];
    const living = ctx.enemies.filter(e => e.alive);
    const frame = { ...ctx, enemies: living };
    if (this.timed) this.progress = Math.floor(this.elapsed / 1000);
    switch (this.station.goal) {
      case "purge": this.purge(frame); break;
      case "beacon": this.beacon(frame); break;
      case "runes": this.runes(frame); break;
      case "capture": this.capture(frame, dt); break;
      case "courier": this.courier(frame); break;
      case "hunt": this.hunt(frame); break;
      case "escort": this.escort(frame, dt); break;
      case "dodge": this.dodge(frame); break;
      case "siege": this.siege(frame); break;
      case "harvest": this.harvest(frame); break;
      case "eclipse": this.eclipse(frame, dt); break;
      case "duel": this.duel(frame); break;
    }
    const cleared = this.station.goal !== "duel" || !living.length;
    if (this.result === "playing" && this.progress >= this.total && cleared) {
      this.result = "won";
      this.detail = "目标达成";
    }
    if (this.result !== "playing") {
      this.markers = [];
      this.gates = [];
      return;
    }
    this.gates = this.gates.filter(g => {
      if (this.elapsed < g.due) {
        this.mark("gate", g.point, g.role === "boss" ? 57 : 26, true,
          1 - (g.due - this.elapsed) / warmup, g.role === "runner" ? "袭" : "");
        return true;
      }
      const id = ctx.spawn(g.kind, g.point.x, g.point.y, g.role);
      this.tracked.set(id, g.role);
      return false;
    });
  }

  private mark(type: Marker["type"], p: Point, radius: number, active = true, progress = 0, label = "") {
    this.markers.push({ type, x: p.x, y: p.y, radius, active, progress: clamp(progress, 0, 1), label });
  }

  private gate(ctx: EncounterContext, role: Role = "mob", at?: Point) {
    const s = this.station, i = this.serial++;
    const kind = role === "runner" ? "fly" : role === "pylon" ? "warden" :
      role === "boss" ? "boss" : s.foes[(i + s.formation) % s.foes.length];
    const start = (s.formation + i * (s.formation % 2 ? 5 : 7)) % 12;
    let point = at;
    for (let n = 0; !point && n < fronts.length; n++) {
      const p = fronts[(start + n) % fronts.length];
      if (distance(p, ctx.player) < 180 || this.rocks.some(r => distance(p, r) < 86) ||
          this.gates.some(g => distance(g.point, p) < 90) || ctx.enemies.some(e => distance(e, p) < 75)) continue;
      point = p;
    }
    this.gates.push({ kind, role, point: point ?? fronts[start], due: this.elapsed + warmup });
  }

  private occupied(ctx: EncounterContext, role: Role = "mob") {
    return ctx.enemies.filter(e => (e.role ?? this.tracked.get(e.id) ?? "mob") === role).length +
      this.gates.filter(g => g.role === role).length;
  }

  private pressure(ctx: EncounterContext, cap = 3, interval = 3700) {
    const s = this.station;
    // Encounters have a readable opening, then build pressure in two steps.
    // This keeps the first approach approachable while making late objectives
    // feel like a deliberate escalation instead of a flat spawn loop.
    const progress = clamp(this.elapsed / Math.max(1, this.total * 1000), 0, 1);
    const acceleration = progress > .82 ? .66 : progress > .56 ? .78 : progress > .28 ? .9 : 1;
    const limit = cap + (s.route === 1 || s.route === 3 ? 1 : 0) +
      (progress > .62 ? 1 : 0) + (progress > .88 ? 1 : 0);
    if (this.elapsed < this.nextSpawn || this.occupied(ctx) >= limit) return;
    this.gate(ctx);
    this.nextSpawn = this.elapsed + Math.max(1450, (interval - s.tier * 150) * acceleration);
  }

  private purge(ctx: EncounterContext) {
    if (!ctx.enemies.length && !this.gates.length) {
      this.progress = this.round;
      if (this.round === this.total) return;
      const s = this.station;
      const size = 4 + (this.round % 2) + (s.route % 2);
      for (let i = 0; i < size; i++) this.gate(ctx);
      this.round++;
    }
    this.detail = "第 " + this.round + " 波 · 剩余 " + (ctx.enemies.length + this.gates.length) + " 名";
  }

  private beacon(ctx: EncounterContext) {
    for (const e of ctx.enemies) {
      if (this.tracked.get(e.id) !== "runner" || distance(e, center) > 48) continue;
      this.tracked.delete(e.id);
      ctx.remove(e.id);
      ctx.pulse(center.x, center.y, red);
      if (--this.beaconHP <= 0) {
        this.detail = "灯芯熄灭";
        this.result = "lost";
        return;
      }
    }
    const left = this.total * 1000 - this.elapsed;
    const s = this.station;
    if (this.elapsed >= this.nextAttack && left > 4700 && this.occupied(ctx, "runner") < 5) {
      const count = this.attack % 3 === 2 ? 2 : 1;
      for (let i = 0; i < count; i++) {
        this.gate(ctx, "runner", this.route[(this.attack + i * 2) % this.route.length]);
      }
      this.attack++;
      this.nextAttack = this.elapsed + 3300 - s.tier * 180;
    }
    if (left > 2600) this.pressure(ctx, 2, 6100);
    this.mark("beacon", center, 48, true, this.beaconHP / 5, String(this.beaconHP));
    this.detail = "拦截冲灯飞虫 · 灯芯 " + this.beaconHP + "/5";
  }

  private runes(ctx: EncounterContext) {
    const target = this.route[this.progress];
    if (distance(target, ctx.player) <= 41) {
      ctx.pulse(target.x, target.y, blue);
      if (++this.progress === this.total) return;
    }
    for (let i = this.progress; i < Math.min(this.total, this.progress + 3); i++) {
      this.mark("rune", this.route[i], 41, i === this.progress, 0, String(i + 1));
    }
    this.detail = "按顺序踏上第 " + (this.progress + 1) + " 枚符文" +
      (this.elapsed > this.total * 1000 * .56 ? " · 增援正在加速" : "");
    this.pressure(ctx, 4, 3400);
  }

  private capture(ctx: EncounterContext, dt: number) {
    const target = this.route[this.progress];
    const inside = distance(target, ctx.player) <= 71;
    if (inside) {
      this.charge += dt;
      if (this.charge >= 5850) {
        ctx.pulse(target.x, target.y, gold);
        this.charge = 0;
        if (++this.progress === this.total) return;
      }
    }
    this.detail = this.charge > 0 && inside ?
      "净化中 · " + Math.floor(100 * this.charge / 5850) + "%" : "进入亮圈 · 离开后保留进度";
    this.mark("zone", this.route[this.progress], 71, true, this.charge / 5850, String(this.progress + 1));
    this.pressure(ctx, 3, 3300);
  }

  private courier(ctx: EncounterContext) {
    const p = ctx.player;
    if (this.carrying && distance(p, center) <= 53) {
      this.carrying = false;
      ctx.pulse(center.x, center.y, gold);
      if (++this.progress === this.total) return;
    }
    const next = this.route[this.progress];
    if (!this.carrying && distance(p, next) <= 38) {
      this.carrying = true;
      ctx.pulse(next.x, next.y, blue);
    }
    this.mark("home", center, 53, this.carrying);
    if (this.carrying) this.mark("seed", { x: p.x, y: Math.max(75, p.y - 42) }, 13, false);
    else this.mark("seed", next, 38);
    this.detail = this.carrying ? "已拾取 · 送回中央星盘" : "靠近光种 · 每次携带一枚";
    this.pressure(ctx, 4, 3300);
  }

  private hunt(ctx: EncounterContext) {
    if (this.progress >= this.total) return;
    if (!this.occupied(ctx, "mark")) {
      this.gate(ctx, "mark");
      if (this.occupied(ctx) < 3) this.gate(ctx);
    }
    for (const e of ctx.enemies) {
      if (this.tracked.get(e.id) === "mark") this.mark("mark", e, 36);
    }
    this.detail = "优先攻击金印精英 · 无需清场";
    this.pressure(ctx, 3, 5300);
  }

  private sail(length: number) {
    while (length > 0 && this.segment < this.route.length) {
      const target = this.route[this.segment];
      const gap = distance(this.light, target);
      const step = Math.min(length, gap);
      this.light = mix(this.light, target, gap ? step / gap : 1);
      this.traveled += step;
      length -= step;
      if (step === gap) this.segment++;
    }
  }

  private escort(ctx: EncounterContext, dt: number) {
    const aboard = distance(ctx.player, this.light) <= 90;
    if (aboard) this.sail(dt * .112);
    if (this.segment >= this.route.length) {
      this.progress = this.total;
      return;
    }
    this.progress = Math.min(99, Math.floor(100 * this.traveled / this.pathLength));
    this.mark("boat", this.light, 90, aboard, this.traveled / this.pathLength);
    this.mark("waypoint", this.route[this.segment], 26);
    this.detail = aboard ? "沿水路护送 · 留在舟边" : "灵舟停泊 · 靠近后继续前进";
    this.pressure(ctx, 3, 3900);
  }

  private dodge(ctx: EncounterContext) {
    const s = this.station;
    const left = this.total * 1000 - this.elapsed;
    if (this.elapsed >= this.nextAttack && left > 2600) {
      // Traverse the arena in alternating rows and columns. Always leave a
      // deliberate double-width gap, as well as space between adjacent shots.
      const side = (this.attack + s.formation) % 4;
      const horizontal = side % 2 === 0;
      const count = horizontal ? 8 : 12;
      const opening = (this.attack * 3 + s.layout) % (count - 1);
      const sign = side < 2 ? 1 : -1;
      for (let i = 0; i < count; i++) {
        if (i === opening || i === opening + 1) continue;
        const x = horizontal ? 480 - sign * 404 : 96 + i * 69;
        const y = horizontal ? 105 + i * 61 : 320 - sign * 244;
        if (distance(ctx.player, { x, y }) < 122) continue;
        ctx.fire(x, y, horizontal ? sign : 0, horizontal ? 0 : sign, 130 + s.tier * 9);
      }
      this.attack++;
      const ramp = this.elapsed / Math.max(1, this.total * 1000) > .58 ? .78 : 1;
      this.nextAttack = this.elapsed + Math.max(1680, (2890 - s.tier * 130) * ramp);
    }
    if (this.elapsed >= this.nextStorm && left > 1450) {
      this.impacts.push({ x: ctx.player.x, y: ctx.player.y, at: this.elapsed });
      this.nextStorm = this.elapsed + 2100 - s.tier * 125;
    }
    this.impacts = this.impacts.filter(p => {
      const t = (this.elapsed - p.at) / 1350;
      if (t < 1) {
        this.mark("meteor", p, 60, true, t);
        return true;
      }
      ctx.pulse(p.x, p.y, red);
      if (distance(ctx.player, p) <= 60) ctx.hurt(1);
      return false;
    });
    this.detail = "穿过弹幕空隙 · 避开落星";
  }

  private siege(ctx: EncounterContext) {
    if (!this.round) {
      this.round++;
      for (const p of this.route) this.gate(ctx, "pylon", p);
      this.nextAttack = this.elapsed + 2150;
    }
    const pylons = ctx.enemies.filter(e => this.tracked.get(e.id) === "pylon");
    for (const e of pylons) this.mark("pylon", e, 42);
    if (pylons.length && this.elapsed >= this.nextAttack && this.occupied(ctx) < 4) {
      const source = pylons[this.attack++ % pylons.length];
      const point = mix(source, center, 75 / distance(source, center));
      const clear = distance(point, ctx.player) > 143 && this.rocks.every(r => distance(point, r) > 75);
      this.gate(ctx, "mob", clear ? point : undefined);
      ctx.pulse(source.x, source.y, red);
      this.nextAttack = this.elapsed + 3600 - this.station.tier * 180 + (this.total - pylons.length) * 380;
    }
    this.detail = "击破祭坛 · 剩余越少增援越慢";
  }

  private harvest(ctx: EncounterContext) {
    this.souls = this.souls.filter(p => {
      const life = 1 - (this.elapsed - p.at) / soulLife;
      if (life <= 0 || this.progress === this.total) return false;
      if (distance(ctx.player, p) <= 39) {
        this.progress++;
        ctx.pulse(p.x, p.y, gold);
        return false;
      }
      this.mark("soul", p, 39, true, life);
      return true;
    });
    if (this.progress === this.total) return;
    if (this.occupied(ctx) === 0) {
      this.gate(ctx);
      this.gate(ctx);
    }
    this.pressure(ctx, 5, 2300);
    this.detail = this.souls.length ? "靠近萤魂 · 八秒后消散" : "击败敌人 · 拾取落下的萤魂";
  }

  private eclipse(ctx: EncounterContext, dt: number) {
    const radius = 115 - this.station.tier * 3;
    const duration = this.total * 1000;
    this.sail(dt * this.pathLength / duration);
    const safe = distance(ctx.player, this.light) <= radius;
    this.exposure = Math.max(0, this.exposure + dt * (safe ? -2 : 1));
    if (this.exposure >= 2450) {
      this.exposure = 0;
      ctx.hurt(1);
    }
    this.mark("moon", this.light, radius, safe, this.exposure / 2450);
    this.detail = safe ? "沿月光移动 · 远离黑夜" : "回到月光下 · 黑夜侵蚀中";
    if (this.elapsed < duration - 3000) this.pressure(ctx, 3, 4600);
  }

  private duel(ctx: EncounterContext) {
    if (!this.round) {
      this.round++;
      this.gate(ctx, "boss");
    }
    this.detail = this.progress ? "守卫已倒下 · 清除剩余召唤物" : "击败守卫 · 留心招式预兆";
  }
}
