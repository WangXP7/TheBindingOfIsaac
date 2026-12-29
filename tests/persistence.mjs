import assert from "node:assert/strict";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { build } from "esbuild";

const bundle = await build({
  stdin: {
    contents: 'export * from "./app/game/voyage"; export * from "./app/game/profile"; export * from "./app/game/campaign";',
    resolveDir: process.cwd(),
  },
  format: "cjs", bundle: true, write: false,
});

// Each page has a private module cache, but the same origin's storage.
function origin() {
  const values = new Map();
  const storage = {
    denyReads: false, denyWrites: false,
    getItem(key) {
      if (storage.denyReads) throw new Error("Access denied");
      return values.get(key) ?? null;
    },
    setItem(key, data) {
      if (storage.denyWrites) throw new Error("Quota exceeded");
      values.set(key, data);
    },
    removeItem(key) {
      if (storage.denyWrites) throw new Error("Storage locked");
      values.delete(key);
    },
  };
  const page = () => {
    const instance = { exports:{} };
    runInNewContext(bundle.outputFiles[0].text, { module:instance, localStorage:storage, window:{localStorage:storage} });
    return instance.exports;
  };
  return { page, storage };
}

const plan = (stage, kind="story") => ({
  kind, stage, deck:["frost","prism","ghost"], hero:"frost", level:"normal",
  cargo:{hp:3, ranks:[2,2,1], bag:{twin:1, fury:2}},
});
const won = config => ({
  phase:"won", config, seed:"fresh", health:2, stats:{maxHealth:5}, magic:{ranks:[2,2,1]},
});
const stats = {elapsedMs:700, damageTaken:1, kills:5};

test("An old tab cannot roll back a chapter, claim a draft twice, or erase a new endless attempt", () => {
  const {page} = origin(), a = page(), b = page();
  const story = a.checkpoint(plan(10));
  assert.equal(a.storeTicket(story, null), "saved");
  const old = b.readTicket("story");
  const draft = a.finishTicket(won(story.plan));
  assert.equal(a.storeTicket(draft, story), "saved");
  const oldDraft = b.readTicket("story");
  const next = a.checkpoint(a.proceed(draft, a.choices(draft)[0]));
  assert.equal(a.storeTicket(next, draft), "saved");
  const chapter = a.finishTicket(won(next.plan));
  assert.equal(a.storeTicket(chapter, next), "saved");
  assert.equal(b.storeTicket(old, null), "conflict");
  assert.equal(b.storeTicket(b.finishTicket(won(old.plan)), old), "conflict");
  assert.equal(b.storeTicket(b.checkpoint(b.proceed(oldDraft)), oldDraft), "conflict");
  assert.equal(b.readTicket("story").plan.stage, 12);
  assert.equal(b.readTicket("story").plan.cargo, undefined);
  const initial = a.checkpoint(plan(5,"endless"));
  assert.equal(a.storeTicket(initial, null), "saved");
  const stale = b.readTicket("endless");
  assert.equal(a.storeTicket(a.checkpoint(initial.plan), initial), "saved");
  assert.equal(b.discard("endless", stale), "conflict");
  assert.equal(b.discard("endless", b.readTicket("endless")), "saved");
  assert.equal(a.readTicket("endless"), undefined);
  assert.equal(a.readTicket("story").plan.stage, 12);
});

test("Quota failures keep the local run playable and retry safely after a competing update", () => {
  const {page, storage} = origin(), a = page(), b = page();
  const first = a.checkpoint(plan(4)), draft = a.finishTicket(won(first.plan));
  assert.equal(a.storeTicket(first, null), "saved");
  storage.denyWrites = true;
  assert.equal(a.storeTicket(draft, first), "memory");
  assert.ok(a.readTicket("story").offer);
  assert.equal(b.readTicket("story").offer, undefined);
  storage.denyWrites = false;
  const next = a.checkpoint(a.proceed(draft, a.choices(draft)[0]));
  assert.equal(a.storeTicket(next, draft), "saved");
  assert.equal(b.readTicket("story").plan.stage, 5);
  storage.denyWrites = true;
  const local = a.finishTicket(won(next.plan));
  assert.equal(a.storeTicket(local, next), "memory");
  storage.denyWrites = false;
  assert.equal(b.storeTicket(b.checkpoint(plan(7)), b.readTicket("story")), "saved");
  assert.equal(a.storeTicket(a.checkpoint(a.proceed(local)), local), "conflict");
  assert.equal(a.readTicket("story").plan.stage, 7);
});

test("A denied read cannot overwrite an unseen save; a temporary deletion cannot erase another page's run", () => {
  const {page,storage} = origin(), a = page(), b = page();
  const initial = a.checkpoint(plan(12,"endless"));
  assert.equal(a.storeTicket(initial, null), "saved");
  storage.denyReads = true;
  const blind = b.checkpoint(plan(0,"endless"));
  assert.equal(b.storeTicket(blind, null), "memory");
  assert.equal(b.readTicket("endless").plan.stage, 0);
  storage.denyReads = false;
  assert.equal(b.discard("endless", blind), "conflict");
  storage.denyWrites = true;
  assert.equal(a.discard("endless", initial), "memory");
  assert.equal(a.readTicket("endless"), undefined);
  storage.denyWrites = false;
  assert.equal(b.storeTicket(b.checkpoint(plan(13,"endless")), b.readTicket("endless")), "saved");
  assert.equal(a.storeTicket(a.checkpoint(plan(0,"endless")), null), "conflict");
  assert.equal(a.readTicket("endless").plan.stage, 13);
});

test("Profile retries merge both pages' records without granting duplicate first wins", () => {
  const {page,storage} = origin(), a = page(), b = page();
  a.lightStar("damage");
  storage.denyWrites = true;
  assert.ok(a.recordStation(plan(0), stats, true, 1).sessionOnly);
  assert.ok(a.recordStation(plan(1), stats, true, 1).sessionOnly);
  storage.denyWrites = false;
  b.recordStation(plan(0), stats, true, 1);
  b.recordStation(plan(2), stats, true, 1);
  assert.equal(a.readProfile().attempts, 4);
  assert.equal(a.readProfile().attempts, 4);
  assert.equal(a.recordStation(plan(3), stats, true, 1).sessionOnly, false);
  const loaded = page().readProfile();
  assert.deepEqual([...loaded.cleared], [0,1,2,3]);
  assert.equal(loaded.attempts, 5);
  assert.equal(loaded.kills, 25);
  assert.equal(loaded.earned, 5);
  assert.equal(loaded.stars, 4);
  assert.deepEqual([...loaded.talents], ["damage"]);
});

test("An unreadable profile recovers without losing old clears or merging daily into story", () => {
  const {page,storage} = origin();
  page().recordStation(plan(0), stats, true, 1);
  const a = page();
  storage.denyReads = true;
  assert.ok(a.recordStation({...plan(123,"daily"),day:5000}, stats, true, 1).sessionOnly);
  storage.denyReads = false;
  assert.equal(a.recordStation(plan(0,"classic"), stats, true, 1).sessionOnly, false);
  const loaded = page().readProfile();
  assert.deepEqual([...loaded.cleared], [0]);
  assert.deepEqual([...loaded.daily], [5000]);
  assert.equal(loaded.classic, 1);
  assert.equal(loaded.earned, 6);
});

test("Bad cargo cannot crash a resume or block a fresh run; valid legacy checkpoints migrate", () => {
  const {page,storage} = origin(), a = page();
  const key = "tearfall.voyage.2.story";
  for (const cargo of [0,false,"",null,[],{}, {...plan(2).cargo, ranks:[1,2,5]}, {...plan(2).cargo, bag:{twin:3}}]) {
    storage.setItem(key, JSON.stringify({plan:{...plan(3), cargo}}));
    assert.equal(a.readTicket("story"), undefined);
    assert.equal(a.storeTicket(a.checkpoint(plan(0)), null), "saved");
  }
  storage.setItem(key, JSON.stringify({plan:plan(4)}));
  const old = a.readTicket("story");
  assert.equal(a.storeTicket(a.checkpoint(plan(5)), old), "saved");
  assert.equal(page().readTicket("story").plan.stage, 5);
});
