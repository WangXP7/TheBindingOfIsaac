import { existsSync } from "node:fs";
import { chromium } from "playwright";
import { startProdServer } from "../node_modules/vinext/dist/server/prod-server.js";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";

const executablePath = process.env.BROWSER_PATH ||
  (existsSync("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe") ?
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" : undefined);
const host = "127.0.0.1";
const base = "outputs/ascension/qa";
await mkdir(base, {recursive:true});
const { server, port } = await startProdServer({ host, port: 0 });
const url = "http://" + host + ":" + port;
let browser;
const errors = [];
try {
  browser = await chromium.launch({ executablePath, headless: true });
  const page = await browser.newPage({viewport:{width:1366,height:768}});
  page.setDefaultTimeout(18000);
  page.on("pageerror", e=>errors.push(e.message));
  page.on("console", msg=>{ if (msg.type()==="error") errors.push(msg.text().slice(0,300)); });
  page.on("response", response=>{
    if (response.status()>=400) errors.push(response.url()+" "+response.status());
  });
  await page.goto(url);
  await page.getByTestId("start-button").waitFor();
  await page.waitForFunction(()=>document.querySelector('[data-phase="title"]'));
  assert.equal(await page.evaluate(()=>typeof window.__ISAAC_E2E__), "undefined");
  await page.screenshot({path:base+"/production-title.png"});
  await page.keyboard.press("Enter");
  await page.getByTestId("mode-story").waitFor();
  await page.keyboard.press("Escape");
  await page.getByTestId("start-button").click();
  await page.waitForFunction(()=>document.querySelector('[data-phase="playing"]'));
  await page.waitForTimeout(1050);
  await page.screenshot({path:base+"/production-room.png"});
  await page.keyboard.down("ArrowRight");
  await page.waitForTimeout(450);
  await page.keyboard.up("ArrowRight");
  await page.keyboard.press("p");
  await page.getByTestId("pause-overlay").waitFor();
  await page.getByRole("button",{name:"继续下潜"}).click();
  await page.keyboard.press("m");
  await page.getByRole("button",{name:"开启声音"}).waitFor();
  assert.deepEqual(errors,[]);
  console.log("Production: hydration, title, audio, keyboard, pause, mute and no debug API passed");
  await page.context().close();

  const p = await browser.newPage({viewport:{width:1120,height:700}});
  p.setDefaultTimeout(16000);
  p.on("pageerror", e=>errors.push(e.message));
  await p.addInitScript(()=>{
    const original=window.fetch;
    window.testDownloads=0;
    window.testCues=[];
    window.fetch=(file,...args)=>{
      if (String(file).split("?")[0].endsWith("bell.mp3") && !window.testDownloads++) {
        return Promise.resolve(new Response("simulated interruption",{status:503}));
      }
      return original(file,...args);
    };
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args) {
      if(this.loop) window.testCues.push(this.buffer.duration);
      return start.apply(this,args);
    };
  });
  await p.goto(url+"/?e2e=1");
  await p.waitForFunction(()=>window.__ISAAC_E2E__?.snapshot().ready);
  await p.getByTestId("start-button").click();
  await p.evaluate(async()=>{
    const a=window.__ISAAC_E2E__;
    await a.reset({seed:"DEEPS-14"});
    await a.setPlayerInvulnerable(true);
  });
  await p.waitForFunction(()=>window.testCues.length===1);
  const path = await p.evaluate(()=>{
    const s=window.__ISAAC_E2E__.snapshot();
    const visit=(id,from)=>{
      const room=s.dungeon.rooms.find(r=>r.id===id);
      if (room.kind==="boss")return [id];
      for (const dest of room.neighbors) if (dest!==from) {
        const rest=visit(dest,id);
        if(rest)return [id,...rest];
      }
    };
    return visit(s.room.id).slice(1);
  });
  for (const id of path) {
    const d=await p.evaluate(async id=>{
      const a=window.__ISAAC_E2E__;
      for(const e of a.snapshot().room.enemies.filter(e=>e.alive))await a.damageEntity(e.id,999);
      const {approach:{x,y,key}}=a.snapshot().room.doors.find(d=>d.toRoomId===id);
      await a.placePlayer(x,y);
      return key;
    },id);
    await p.keyboard.down(d);
    await p.waitForFunction(id=>window.__ISAAC_E2E__.snapshot().room.id===id,id);
    await p.keyboard.up(d);
  }
  await p.locator(".audio-error").click();
  await p.waitForFunction(()=>window.testCues.some(t=>t<100));
  assert.equal(await p.evaluate(()=>window.testDownloads), 2);
  await p.waitForTimeout(450);
  assert.equal(await p.locator(".audio-error").count(), 0);
  assert.deepEqual(errors, []);
  console.log("Production: first boss track fails, second request plays correctly");
} catch (e) {
  console.error(errors);
  throw e;
} finally {
  await browser?.close();
  server.closeAllConnections();
  await new Promise(resolve=>server.close(resolve));
}
