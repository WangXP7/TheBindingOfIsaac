import assert from "node:assert/strict";
import test from "node:test";
import { build } from "esbuild";

const bundle = await build({
  stdin: { contents: 'export * from "./app/game/encounter"; export * from "./app/game/campaign";', resolveDir: process.cwd() },
  bundle: true, write: false, format: "esm",
});
const { Encounter, rocksFor, stationAt, goals, TOTAL } = await import(
  "data:text/javascript;base64," + Buffer.from(bundle.outputFiles[0].contents).toString("base64"));

const center = { x: 480, y: 320 };
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function move(p, target, step) {
  const fraction = Math.min(1, step / (dist(p, target) || 1));
  p.x += (target.x - p.x) * fraction;
  p.y += (target.y - p.y) * fraction;
}

// A deterministic 10 Hz objective pilot, NOT a Phaser survival benchmark.
// Match normal-mode HP and single-target sustained DPS. Projectiles and enemy
// tactics are covered in the browser; use the pilot to test route viability,
// pacing and soft-locks even after a wave has been completely exhausted.
function health(s, kind, role) {
  const level = 1 + s.region % 3;
  const normal = {
    warden: 16 + level * 3, spider: 5 + level * 1.1, drake: 11 + level * 2,
    witch: 9 + level * 1.8, fly: 4.5 + level * 1.4, charger: 9 + level * 2.5,
    shooter: 7 + level * 2, summon: 3.5 + level,
  };
  return ({ runner: 6, boss: 410 + 58 * s.tier, mark: 48 + 5 * s.tier, pylon: 58 + 6 * s.tier })[role]
    ?? normal[kind] * (1 + .09 * s.tier);
}

function arena(s) {
  const game = new Encounter(s);
  const rocks = rocksFor(s);
  let serial = 0;
  const ctx = {
    player: { ...center }, enemies: [], hits: 0, shots: 0,
    spawn(kind, x, y, role) {
      assert.ok(x >= 75 && x <= 885 && y >= 75 && y <= 565);
      const id = String(++serial);
      const shield = s.route === 3 && (["mark", "boss", "pylon"].includes(role) || serial % 4 === 1);
      const hp = health(s, kind, role) + (shield ? 9 + s.tier : 0);
      assert.ok(Number.isFinite(hp) && hp > 0);
      assert.ok(rocks.every(r => dist(r, { x, y }) >= (role === "pylon" ? 110 : role === "boss" ? 80 : 65)),
        "unsafe spawn " + [s.stage, s.goal, kind, x, y]);
      ctx.enemies.push({ x, y, id, kind, role, alive: true, hp });
      return id;
    },
    hurt(n) { ctx.hits += n; },
    fire(x, y, dx, dy, speed) {
      assert.ok(Math.abs(Math.hypot(dx, dy) - 1) < .001 && speed > 0);
      ctx.shots++;
    },
    pulse() {},
    remove(id) { ctx.enemies = ctx.enemies.filter(e => e.id !== id); },
  };
  function kill(enemy) {
    enemy.alive = false;
    game.fall(enemy);
    ctx.remove(enemy.id);
  }
  function tick(ms = 100) { game.update(ctx, ms); return game.snapshot(); }
  return { ctx, rocks, kill, tick, game };
}

function pilot(s) {
  const { ctx, rocks, tick, kill } = arena(s);
  const player = ctx.player;
  let state = tick(0);
  for (let t = 0; t < 1500; t++) {
    if (state.outcome !== "playing") {
      assert.equal(state.outcome, "won", JSON.stringify([s, state]));
      assert.equal(state.total, state.progress);
      assert.equal(ctx.hits, 0, "avoidable damage " + [s.stage, s.goal]);
      return state.time / 1000;
    }
    const marker = type => state.markers.find(m => m.type === type && m.active);
    const target = marker("rune") ?? marker("zone") ?? marker("seed") ?? marker("home") ??
      state.markers.find(m => m.type === "moon" || m.type === "boat") ??
      state.markers.filter(m => m.type === "soul" && m.progress * 8.3 > dist(player, m) / 186)
        .sort((a, b) => dist(player, a) - dist(player, b))[0];
    if (target) {
      move(player, target, 18.6); // slowest base hero
      if (target.type !== "soul") {
        assert.ok(rocks.every(r => Math.abs(player.x - r.x) >= 47 || Math.abs(player.y - r.y) >= 42),
          "blocked objective " + JSON.stringify({ s, player, target, rocks }));
      }
    } else if (marker("meteor")) {
      const p = marker("meteor");
      move(player, { x: p.x < center.x ? p.x + 92 : p.x - 92, y: p.y }, 18.6);
    }
    for (const e of ctx.enemies) {
      if (e.role === "runner") {
        move(e, center, 4.2 + .2 * s.tier);
        assert.ok(rocks.every(r => dist(r, e) > 57), "blocked beacon route");
      } else if (e.role === "mob") move(e, player, 5);
    }
    const victim = ctx.enemies.find(e => e.role === "runner") ??
      ctx.enemies.find(e => e.role === "mark" || e.role === "pylon" || e.role === "boss") ?? ctx.enemies[0];
    if (victim) {
      victim.hp -= 1.6; // 16 sustained single-target DPS, no AOE
      if (victim.hp <= 0) kill(victim);
    }
    state = tick();
  }
  assert.fail("stalled " + JSON.stringify({ s, state }));
}

test("all 576 contracts complete with a moving, normal-DPS pilot", t => {
  const samples = Object.fromEntries(goals.map(g => [g, []]));
  for (let i = 0; i < TOTAL; i++) {
    const s = stationAt(i);
    samples[s.goal].push(pilot(s));
  }
  const sum = values => values.reduce((a, b) => a + b, 0);
  const seconds = sum(Object.values(samples).flat());
  for (const [goal, values] of Object.entries(samples)) {
    t.diagnostic(goal + ": mean " + (sum(values) / values.length).toFixed(1) + "s");
  }
  t.diagnostic("Total objective time: " + (seconds / 3600).toFixed(2) +
    "h · mean " + (seconds / TOTAL).toFixed(1) + "s");
  assert.ok(seconds / TOTAL >= 35 && seconds / TOTAL <= 55);
});

test("each trial override works in every station; geometry is deterministic", () => {
  const layouts = new Set();
  for (let i = 0; i < TOTAL; i++) {
    for (const goal of goals) {
      const s = stationAt(i, goal);
      const rocks = rocksFor(s);
      assert.deepEqual(rocks, rocksFor(s));
      if (goal === "beacon") assert.equal(rocks.length, 0);
      else assert.ok(rocks.length >= 2 && rocks.length <= 5, "rock count " + [i, goal, rocks.length]);
      for (const r of rocks) {
        assert.ok(dist(r, center) >= 100);
        assert.ok(rocks.every(q => r === q || dist(q, r) > 120));
      }
      if (goal === "duel") layouts.add(JSON.stringify(rocks));
      if (goal !== stationAt(i).goal) pilot(s);
    }
  }
  assert.equal(layouts.size, 12);
});

test("unopposed runners eventually extinguish the beacon, and failure is terminal", () => {
  const { ctx, tick } = arena(stationAt(0, "beacon"));
  let state = tick();
  while (state.outcome === "playing") {
    for (const e of ctx.enemies) if (e.role === "runner") move(e, center, 4.2);
    state = tick();
  }
  assert.equal(state.outcome, "lost");
  assert.ok(state.remaining > 0);
  assert.deepEqual(tick(9999), state);
});

test("duel cannot finish before the last summoned enemy has fallen", () => {
  const { ctx, tick, kill, game } = arena(stationAt(11, "duel"));
  const alert = tick();
  assert.equal(alert.markers[0].type, "gate");
  assert.equal(alert.outcome, "playing");
  tick(1000);
  ctx.spawn("summon", 150, 150, "mob");
  const [boss, summon] = ctx.enemies;
  kill(boss);
  game.fall(boss);
  assert.equal(tick().outcome, "playing");
  kill(summon);
  const done = tick();
  assert.equal(done.outcome, "won");
  assert.equal(done.progress, 1);
  assert.deepEqual(done, tick(1000));
});

test("expired souls are replaced; captured progress is preserved on exit", () => {
  const harvest = arena(stationAt(0, "harvest"));
  harvest.tick(0);
  harvest.tick(1000);
  for (const e of [...harvest.ctx.enemies]) harvest.kill(e);
  const fresh = harvest.tick();
  assert.ok(fresh.markers.some(m => m.type === "soul"));
  const expired = harvest.tick(8500);
  assert.equal(expired.progress, 0);
  assert.ok(!expired.markers.some(m => m.type === "soul"));
  assert.ok(harvest.ctx.enemies.length > 0);

  const capture = arena(stationAt(0, "capture"));
  const zone = state => state.markers.find(m => m.type === "zone");
  const target = zone(capture.tick());
  capture.ctx.player = target;
  const advanced = zone(capture.tick(2000));
  assert.ok(advanced.progress > 0);
  capture.ctx.player = center;
  assert.equal(zone(capture.tick(3000)).progress, advanced.progress);
  capture.ctx.player = target;
  assert.equal(capture.tick(4000).progress, 1);
});

test("meteor and moon both give time to react, then damage a stationary player", () => {
  for (const goal of ["dodge", "eclipse"]) {
    const { ctx, tick, game } = arena(stationAt(0, goal));
    const intro = tick(0);
    assert.deepEqual(JSON.parse(JSON.stringify(intro)), intro);
    intro.markers.pop();
    assert.ok(game.snapshot().markers.length);
    for (let i = 0; i < 10; i++) tick();
    assert.equal(ctx.hits, 0);
    for (let i = 0; i < 40; i++) tick();
    assert.ok(ctx.hits >= 1);
    if (goal === "dodge") assert.ok(ctx.shots > 0);
  }
});
