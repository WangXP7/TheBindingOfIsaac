import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";

const file = resolve("outputs/ascension/TEARFALL.html");
const url = new URL(process.env.GAME_URL || pathToFileURL(file));
url.searchParams.set("e2e", "1");
assert.ok(["localhost", "127.0.0.1", "[::1]", ""].includes(url.hostname), "Run against a local game");
const edgePath = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const executablePath = process.env.BROWSER_PATH || (existsSync(edgePath) ? edgePath : undefined);
const browser = await chromium.launch({ executablePath, headless: true });
const out = "outputs/ascension/qa";
await mkdir(out, { recursive: true });

const errors = [];
async function pageFor(width, height, mobile = false) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: mobile, isMobile: mobile });
  page.setDefaultTimeout(15000);
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error") errors.push(m.text().slice(0, 450)); });
  await page.addInitScript(() => {
    const start = AudioBufferSourceNode.prototype.start;
    window.audioStarts = [];
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.loop) window.audioStarts.push([this.buffer.duration, this.loopStart, this.loopEnd]);
      return start.apply(this, args);
    };
  });
  await page.goto(url.href);
  await page.waitForFunction(() => window.__ISAAC_E2E__?.snapshot().ready);
  return page;
}

const shot = async (page, name) => {
  await page.waitForTimeout(280);
  await page.screenshot({ path: `${out}/${name}.png` });
};
const snapshot = page => page.evaluate(() => window.__ISAAC_E2E__.snapshot());
const command = (page, method, ...args) =>
  page.evaluate(([key, argv]) => window.__ISAAC_E2E__[key](...argv), [method, args]);
const click = (p, label) => p.getByRole("button", { name: label, exact: true }).click();
const state = (p, phase) => p.waitForFunction(want => window.__ISAAC_E2E__.snapshot().phase === want, phase);
const live = s => s.room.enemies.filter(e => e.alive);


function route(s, kind) {
  const rooms = new Map(s.dungeon.rooms.map(r => [r.id, r]));
  const queue = [[s.room.id]];
  const seen = new Set();
  while (queue.length) {
    const path = queue.shift();
    const room = rooms.get(path.at(-1));
    if (room.kind === kind) return path.slice(1);
    if (seen.has(room.id)) continue;
    seen.add(room.id);
    for (const id of room.neighbors) queue.push([...path, id]);
  }
  throw new Error("No route to " + kind);
}

async function keyboardTest() {
  const page = await pageFor(1366, 768);
  try {
    await shot(page, "desktop-title");
    await click(page, "游戏设置");
    await page.getByRole("slider", {name: "游戏音效"}).press("Home");
    await page.getByRole("checkbox", {name: "减少动态效果"}).check();
    await shot(page, "settings");
    await click(page, "完成");
    await page.reload();
    await page.waitForFunction(() => !!window.__ISAAC_E2E__);
    await click(page, "游戏设置");
    assert.equal(await page.getByRole("slider", {name:"游戏音效"}).inputValue(), "0");
    assert.ok(await page.getByRole("checkbox", {name:"减少动态效果"}).isChecked());
    await page.getByRole("checkbox", {name:"减少动态效果"}).uncheck();
    await page.keyboard.press("Escape");
    await click(page, "遗物图鉴");
    await shot(page, "collection");
    await click(page, "关闭");
    await click(page, "操作指南");
    await shot(page, "guide");
    await click(page, "明白了");
    await page.keyboard.press("m");
    await page.getByRole("button", {name:"开启声音"}).waitFor();
    await page.keyboard.press("m");
    await page.getByTestId("start-button").click();
    await state(page, "playing");
    await page.waitForFunction(() => window.audioStarts.length > 0);
    await shot(page, "opening");
    const s = await snapshot(page);
    const { key } = s.room.doors[0].approach;
    await page.keyboard.down(key);
    await page.waitForFunction(id => window.__ISAAC_E2E__.snapshot().room.id !== id, s.room.id);
    await page.keyboard.up(key);
    const busy = await snapshot(page);
    assert.ok(busy.room.doors.every(door => !door.open));
    assert.ok(live(busy).length >= 3);
    await page.keyboard.down("ArrowUp");
    await page.waitForFunction(() => window.__ISAAC_E2E__.snapshot().run.shotsFired >= 3);
    await shot(page, "combat");
    await page.keyboard.up("ArrowUp");
    await page.keyboard.press("Escape");
    await state(page, "paused");
    const stopped = await snapshot(page);
    await shot(page, "pause");
    assert.equal((await snapshot(page)).run.elapsedMs, stopped.run.elapsedMs);
    await page.keyboard.press("p");
    await state(page, "playing");
    await page.evaluate(() => window.dispatchEvent(new Event("blur")));
    await state(page, "paused");
    await click(page, "返回标题");
    await click(page, "保留进度");
    await state(page, "paused");
    await click(page, "返回标题");
    await click(page, "确认返回标题");
    await state(page, "title");
    await page.getByTestId("start-button").click();
    assert.equal((await snapshot(page)).health, 6);
    assert.equal(await page.evaluate(() => window.audioStarts.length), 1, "duplicate music");
    console.log("Keyboard, music, preferences, pause and title: passed");
  } finally { await page.context().close(); }
}

async function touchTest() {
  const page = await pageFor(390,844,true);
  try {
    await shot(page, "portrait-title");
    await page.getByTestId("start-button").tap();
    await state(page, "playing");
    await page.waitForFunction(() => window.__ISAAC_E2E__.snapshot().run.elapsedMs > 650);
    const client = await page.context().newCDPSession(page);
    const stick = await page.getByTestId("move-stick").boundingBox();
    const right = await page.getByTestId("shoot-right").boundingBox();
    const up = await page.getByTestId("shoot-up").boundingBox();
    const center = (box, id, dx = 0) => ({ x: box.x + box.width * (.5 + dx), y: box.y + box.height / 2, id });
    const touch = (type, ...touchPoints) => client.send("Input.dispatchTouchEvent", {type, touchPoints});
    await touch("touchStart", center(stick, 1, .31), center(right, 2));
    await page.waitForFunction(() => window.__ISAAC_E2E__.snapshot().input.shootX > .8);
    await shot(page, "portrait-play");
    const after = await snapshot(page);
    assert.ok(after.player.x > 490 && after.run.shotsFired > 0, "simultaneous shooting and movement");
    await touch("touchMove", center(stick, 1, .31), center(up, 2));
    await page.waitForFunction(() => window.__ISAAC_E2E__.snapshot().input.shootY < -.8);
    await touch("touchEnd");
    await page.waitForFunction(() => window.__ISAAC_E2E__.snapshot().input.source === null);
    for (const [width, height] of [[320,568],[720,1080],[768,1024]]) {
      await page.setViewportSize({ width, height });
      await shot(page, "portrait-" + width);
      const arena = await page.locator(".game-stage canvas").boundingBox();
      assert.ok(arena.x >= -1 && arena.x + arena.width <= width + 1, "arena clipped at width " + width);
      for (const selector of [".stick", ".shoot-pad"]) {
        const control = await page.locator(selector).boundingBox();
        assert.ok(control.y >= arena.y + arena.height - 1 && control.y + control.height <= height + 1,
          selector + " covers playfield at width " + width);
      }
    }
    await page.setViewportSize({width:844, height:390});
    await shot(page, "landscape-play");
    await click(page, "暂停游戏");
    await shot(page, "landscape-pause");
    const box = await page.getByRole("button", {name:"返回标题"}).boundingBox();
    assert.ok(box.y + box.height < 390);
    await click(page, "返回标题");
    await click(page, "确认返回标题");
    await shot(page, "landscape-title");
    console.log("Touch, dual pointers, slide shooting and rotation: passed");
  } finally { await page.context().close(); }
}

// This route checks invariants, not combat balance. Only this test uses
// invulnerability, explicit damage or teleporting to an open threshold.
async function takeDoor(page, id) {
  const s = await snapshot(page);
  const door = s.room.doors.find(d => d.toRoomId === id);
  assert.ok(door?.open && !door.blockerEnabled && door.triggerEnabled);
  const {x, y, key} = door.approach;
  await command(page, "placePlayer", x, y);
  await page.keyboard.down(key);
  try { await page.waitForFunction(target => window.__ISAAC_E2E__.snapshot().room.id === target, id); }
  finally { await page.keyboard.up(key); }
}

async function navigate(page, target) {
  const path = route(await snapshot(page), target);
  for (const id of path) {
    await takeDoor(page, id);
    const s = await snapshot(page);
    if (s.room.kind !== "normal" || s.room.status === "cleared") continue;
    assert.ok(s.room.doors.every(d => !d.open && !d.triggerEnabled && d.blockerEnabled));
    if (s.run.roomsCleared === 0) {
      const door = s.room.doors[0];
      const { key, x, y } = door.approach;
      await command(page, "placePlayer", x, y);
      await page.keyboard.down(key);
      await page.waitForFunction(t => window.__ISAAC_E2E__.snapshot().run.elapsedMs > t, s.run.elapsedMs + 560);
      await page.keyboard.up(key);
      assert.equal((await snapshot(page)).room.id, id, "sealed door crossed");
      await shot(page, "telegraphs");
    }
    for (const enemy of live(s)) await command(page, "damageEntity", enemy.id, 10000);
    const clear = await snapshot(page);
    assert.equal(clear.room.hostilesAlive, 0);
    assert.ok(clear.room.doors.every(d => d.open && !d.blockerEnabled));
    if (s.run.roomsCleared === 0) {
      await shot(page, "drop");
      await command(page, "placePlayer", 480, 320);
      await page.waitForFunction(() => window.__ISAAC_E2E__.snapshot().inventory.length > 0);
    }
  }
}

async function progressionTest() {
  const page = await pageFor(1366,768);
  const seed = "DEEPS-14";
  try {
    await page.getByTestId("start-button").click();
    await command(page, "reset", {seed});
    const first = await snapshot(page);
    await command(page, "damagePlayer", 100, {bypassIFrames:true});
    await state(page, "dead");
    await shot(page, "defeat");
    await page.getByTestId("death-overlay").getByTestId("run-stats").waitFor();
    await click(page, "原路重试");
    assert.deepEqual((await snapshot(page)).dungeon, first.dungeon);
    await command(page, "setPlayerInvulnerable", true);
    for (let floor = 1; floor <= 3; floor++) {
      const fresh = await snapshot(page);
      assert.equal(fresh.floor, floor);
      assert.equal(fresh.dungeon.rooms.length, 7 + floor * 2);
      await navigate(page, "treasure");
      await shot(page, "treasure-"+floor);
      const count = (await snapshot(page)).inventory.length;
      await command(page, "placePlayer", 480, 320);
      await page.waitForFunction(n=>window.__ISAAC_E2E__.snapshot().inventory.length > n, count);
      const equipped = await snapshot(page);
      assert.ok(equipped.inventory.every(item=>equipped.player.appearance.includes(item.id)));
      await navigate(page, "boss");
      const before = await snapshot(page);
      const boss = before.room.enemies.find(enemy=>enemy.isBoss);
      assert.ok(boss && boss.alive);
      await command(page, "forceBossAction", "charge");
      await page.waitForFunction(() => window.__ISAAC_E2E__.snapshot().room.enemies.some(e=>e.state==="charge"));
      await command(page, "forceBossAction", "ring");
      await page.waitForFunction(() => window.__ISAAC_E2E__.snapshot().bullets.length > 3);
      await command(page, "forceBossAction", "summon");
      await page.waitForFunction(() => window.audioStarts.some(v => v[0] < 100));
      await shot(page, "boss-"+floor);
      await command(page, "damageEntity", boss.id, 10000);
      const leftover = await snapshot(page);
      assert.ok(live(leftover).length >= 2);
      assert.equal(leftover.phase, "playing");
      assert.equal(leftover.room.status, "active");
      assert.ok(leftover.room.doors.every(door => !door.open));
      assert.ok(!leftover.room.floorExit);
      for (const enemy of live(leftover)) await command(page, "damageEntity", enemy.id, 10000);
      const done = await snapshot(page);
      assert.ok(!done.bullets.length && done.room.doors.every(door => door.open));
      assert.equal(done.run.bossesDefeated, floor);
      if (floor < 3) {
        assert.ok(done.room.floorExit.open);
        await shot(page, "portal-" + floor);
        await command(page, "placePlayer", 540, 320);
        await page.waitForFunction(start => window.__ISAAC_E2E__.snapshot().run.elapsedMs > start + 900,done.run.elapsedMs);
        await page.keyboard.down("a");
        try { await page.waitForFunction(n=>window.__ISAAC_E2E__.snapshot().floor>n, floor); }
        finally { await page.keyboard.up("a"); }
      }
      console.log("Floor", floor, "passed:", done.run.roomsCleared, "rooms,", done.run.itemsCollected, "relics");
    }
    await state(page, "won");
    await page.getByTestId("win-overlay").getByTestId("run-stats").waitFor();
    await shot(page, "victory");
    const starts = await page.evaluate(()=>window.audioStarts);
    assert.equal(starts.filter(v => v[0] < 100).length, 3, "boss should play once per floor");
    assert.ok(starts.every(([duration, start, end]) => start > 0 && end <= duration && end > duration - 1));
    await page.getByTestId("restart-button").click();
    const again = await snapshot(page);
    assert.equal(again.run.kills, 0);
    assert.equal(again.floor, 1);
    assert.equal(again.player.appearance.length, 0);
    assert.notEqual(again.seed, seed);
    console.log("Assisted progression, death, replay, all three bosses, music loops, win and restart passed");
  } catch (error) {
    console.error(errors, (await snapshot(page)).room);
    throw error;
  } finally { await page.context().close(); }
}

try {
  const filter = process.argv.slice(2);
  for (const test of [keyboardTest, touchTest, progressionTest]) {
    if (!filter.length || filter.includes(test.name)) await test();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
