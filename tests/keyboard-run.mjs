// Optional playtest: after choosing a seed the bot can only read snapshots and press keys.
// Timing and room spawns affect the result. This is not a deterministic CI test.
import { mkdir } from "node:fs/promises";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { existsSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const url = new URL(process.env.GAME_URL || pathToFileURL(resolve("outputs/ascension/TEARFALL.html")));
url.searchParams.set("e2e","1");
assert.ok(["localhost", "127.0.0.1", "[::1]", ""].includes(url.hostname), "Run against a local game");
await mkdir("outputs/ascension/qa", { recursive: true });
const edgePath = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const executablePath = process.env.BROWSER_PATH || (existsSync(edgePath) ? edgePath : undefined);
const browser = await chromium.launch({ executablePath, headless: true });
let page;
const errors = [];
const get = ()=>page.evaluate(()=>window.__ISAAC_E2E__.snapshot());
const distance = (a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const directions = Array.from({length:8},(_,i)=>{
  const a = i * Math.PI / 4;
  return { x: Math.cos(a), y: Math.sin(a), idx:i };
});
const stay = { x:0, y:0, idx:8 };
const move = [["d"],["d","s"],["s"],["s","a"],["a"],["a","w"],["w"],["d","w"],[]];
const shoot = move.map(keys=>keys.map(key=>({d:"ArrowRight",s:"ArrowDown",a:"ArrowLeft",w:"ArrowUp"})[key]));
let held = new Set();
async function keys(...want) {
  const next = new Set(want.flat());
  for (const key of held) if (!next.has(key)) await page.keyboard.up(key);
  for (const key of next) if (!held.has(key)) await page.keyboard.down(key);
  held = next;
}

function route(s, target) {
  const pending = [[s.room.id]];
  const seen = new Set();
  while (pending.length) {
    const path = pending.shift(), node = s.dungeon.rooms.find(r => r.id === path.at(-1));
    if (node.kind === target) return path.slice(1);
    if (seen.has(node.id)) continue;
    seen.add(node.id);
    for (const id of node.neighbors) pending.push([...path, id]);
  }
  throw Error("no exit");
}

function visible(p, q, obstacles, room=48) {
  const x=q.x-p.x, y=q.y-p.y;
  const size=x*x+y*y;
  for (const block of obstacles) {
    const t = Math.min(1, Math.max(0, ((block.x-p.x)*x+(block.y-p.y)*y)/(size||1)));
    if (Math.abs(p.x+x*t-block.x)<room && Math.abs(p.y+y*t-block.y)<room-4) return false;
  }
  return true;
}

const center = { x:480, y:320 };
function pathfind(s, goal) {
  const p=s.player;
  if (distance(p,goal)<19) return stay;
  const near=s.obstacles.find(o=>Math.abs(p.x-o.x)<51 && Math.abs(p.y-o.y)<46);
  if (near) {
    if (Math.abs(p.y-near.y)>39) return directions[p.y>near.y?2:6];
    return directions[p.x>near.x?0:4];
  }
  let best;
  const nodes=[goal, center, ...s.obstacles.flatMap(b=>[[-56,-52],[-56,52],[56,-52],[56,52]].map(([x,y])=>({x:b.x+x,y:b.y+y})))];
  for(const n of nodes) {
    if (distance(p,n)<12 || !visible(p,n,s.obstacles,47)) continue;
    const score=distance(p,n)+distance(n,goal)+(visible(n,goal,s.obstacles,46)?0:190);
    if (!best || score < best.score) best={n,score};
  }
  const aim=best?.n??center;
  const dx=aim.x-p.x,dy=aim.y-p.y;
  return directions.reduce((choice,d)=>dx*d.x+dy*d.y>dx*choice.x+dy*choice.y?d:choice);
}

function aimAt(s,p,enemies,lead=0) {
  let best = {score:-Infinity,dir:stay};
  for(const e of enemies) {
    const d=distance(e,p);
    const t=Math.min(.7,d/s.stats.shotSpeed+lead);
    const q={x:Math.min(887,Math.max(73,e.x+e.vx*t)),y:Math.min(567,Math.max(73,e.y+e.vy*t))};
    if (!visible(e,q,s.obstacles,51)) Object.assign(q,{x:e.x,y:e.y});
    const dir = directions[(Math.round(Math.atan2(q.y-p.y,q.x-p.x)*4/Math.PI)+8)%8];
    const error=Math.abs((q.x-p.x)*dir.y-(q.y-p.y)*dir.x);
    const tolerance=(e.isBoss?41:e.kind==="charger"?25:20) + (s.stats.projectiles>1 ? d*.07 : 0);
    const hit = Math.max(0,1-error/tolerance);
    const score = (visible(p,q,s.obstacles,38)?0:-260) - Math.max(0,d-s.stats.range)*1.4
      -d*.39 -error*.95+hit*114+(e.kind==="summon"?55:e.kind==="fly"?29:0);
    if (score>best.score) best={score,dir};
  }
  return best;
}

function fight(s, enemies, previous) {
  let best = {score:-Infinity,dir:stay};
  const p=s.player;
  // Real physics lets the centre reach 54 + 15 = 69 and slide around
  // rounded rock corners. A 72px planning margin must not reject every
  // escape route if the browser missed a frame and we are already there.
  const away = (dx,dy) => directions.reduce((a,d) =>
    d.x*dx+d.y*dy > a.x*dx+a.y*dy ? d : a);
  if (p.x<72 || p.x>888 || p.y<72 || p.y>568) {
    return away(p.x<72 ? 1 : p.x>888 ? -1 : 0, p.y<72 ? 1 : p.y>568 ? -1 : 0);
  }
  const corner = s.obstacles.find(o=>Math.abs(o.x-p.x)<46 && Math.abs(o.y-p.y)<42);
  if (corner) return away(p.x-corner.x, p.y-corner.y);
  for(const dir of [...directions,stay]) {
    let score=dir===previous?3:0;
    let future=p;
    for(const t of [.09,.21,.37,.55]) {
      const next={x:p.x+dir.x*t*s.stats.moveSpeed,y:p.y+dir.y*t*s.stats.moveSpeed};
      if(next.x<72||next.x>888||next.y<72||next.y>568||!visible(p,next,s.obstacles,46)){
        score-=t<.22 ? 2500:18;
        break;
      }
      future=next;
      const wall=Math.min(next.x-70,890-next.x,next.y-70,570-next.y);
      score-=Math.max(0,45-wall)*.11;
      for(const e of enemies) {
        const reach=e.isBoss?60:e.kind==="charger"?42:37;
        const test=Math.min(.36,t);
        const q={x:e.x+e.vx*test,y:e.y+e.vy*test};
        const gap=distance(next,q)-reach;
        if (gap<16) score-= (26-gap)*10;
        score-=Math.max(0,75-gap)*.65;
        if (e.state==="windup" && (!e.isBoss || e.action==="charge")) {
          const across=Math.abs((next.x-e.x)*e.aimY-(next.y-e.y)*e.aimX);
          const along=(next.x-e.x)*e.aimX+(next.y-e.y)*e.aimY;
          if (along>0 && along<300 && across<reach+20) score-=75;
        }
      }
      for (const b of s.bullets) {
        const gap=distance(next,{x:b.x+b.vx*t,y:b.y+b.vy*t})-24;
        score-=Math.max(0,23-gap)*(t<.35?7:3);
      }
    }
    score+=aimAt(s,future,enemies,.1).score*.52-distance(future,center)*.017;
    if (score>best.score) best={score,dir};
  }
  return best.dir;
}

async function play() {
  page = await browser.newPage({ viewport: {width: 1152,height:720} });
  page.setDefaultTimeout(16000);
  page.on("pageerror", e=>errors.push(e.message));
  await page.goto(url.href);
  await page.waitForFunction(()=>window.__ISAAC_E2E__?.snapshot().ready);
  await page.getByTestId("start-button").click();
  const seed=process.argv[2] || "LUNA-5";
  if (seed) await page.evaluate(seed=>window.__ISAAC_E2E__.reset({seed}),seed);
  let previous=stay, lastRoom="", lastKills=0, lastHealth=6, tick=Date.now(), guard=0, noProgress=0;
  const visitedFloors=new Set();
  const started=Date.now();
  while(Date.now()-started < 540000) {
    const s=await get();
    if (s.phase==="won" || s.phase==="dead") {
      await keys();
      await page.waitForTimeout(400);
      await page.screenshot({ path:"outputs/ascension/qa/keyboard-"+s.phase+".png" });
      console.log("Final:",s.phase,s.run,s.seed);
      assert.deepEqual(errors, []);
      assert.equal(s.phase, "won", "The bot fell in combat");
      assert.equal(s.run.bossesDefeated, 3);
      return;
    }
    if (s.room.id!==lastRoom || s.run.kills!==lastKills || s.health!==lastHealth) {
      if (s.room.id!==lastRoom || s.health!==lastHealth)
        console.log(s.seed,Math.round(s.run.elapsedMs/1000),s.room.id,"HP:",s.health,"Kills:",s.run.kills,"Relics:",s.inventory.length,
          "At:",Math.round(s.player.x),Math.round(s.player.y));
      lastRoom=s.room.id;lastKills=s.run.kills;lastHealth=s.health;noProgress=Date.now();
    }
    if (Date.now()-noProgress>34000) {
      await page.screenshot({path:"outputs/ascension/qa/path-stuck.png"});
      console.log("Stalled",s.room.id,s.room.pickup,s.player,s.obstacles,s.room.enemies.filter(e=>e.alive));
      throw new Error("No progress for 34 seconds");
    }
    const enemies=s.room.enemies.filter(e=>e.alive);
    if (enemies.length) {
      const aim=aimAt(s,s.player,enemies).dir;
      previous=fight(s,enemies,previous);
      await keys(shoot[aim.idx], move[previous.idx]);
      if(guard!==s.floor && s.room.kind==="boss" && s.bullets.length>4) {
        guard=s.floor;await page.screenshot({path:"outputs/ascension/qa/play-boss-"+guard+".png"});
      }
    } else {
      if(s.room.kind==="treasure") visitedFloors.add(s.floor);
      let goal;
      if(s.room.pickup || s.room.floorExit) {
        goal=center;
        if(s.room.floorExit && distance(s.player,center)<20)goal={x:480,y:270};
      } else {
        const id=route(s,visitedFloors.has(s.floor)?"boss":"treasure")[0];
        const door=s.room.doors.find(d=>d.toRoomId===id);
        goal={...door.approach};
        if (goal.x===72) goal.x=28;
        if (goal.x===888) goal.x=932;
        if (goal.y===72) goal.y=28;
        if (goal.y===568) goal.y=612;
      }
      previous=pathfind(s,goal);
      await keys(move[previous.idx]);
    }
    await page.waitForTimeout(Math.max(12,56-(Date.now()-tick)));
    tick=Date.now();
  }
  throw Error("play exceeded nine minutes");
}

try { await play(); } finally { await browser.close(); }
