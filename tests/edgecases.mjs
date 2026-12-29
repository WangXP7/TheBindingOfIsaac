import assert from "node:assert/strict";
import {checkGame} from "./browser.mjs";

await checkGame(async({page,send,snap})=>{
  const reset=async(config)=>{
    await send("reset",{seed:"EDGE-9",config:{kind:"trial",stage:0,hero:"storm",level:"normal",
      trial:"hunt",deck:["frost","prism","blade"],...config}});
    await send("setPlayerInvulnerable",true);
    await page.waitForFunction(()=>window.__ISAAC_E2E__.snapshot().room.enemies.length>0);
  };
  let baseHP;
  for(const twin of [0,2]){
    await reset({cargo:{hp:8,ranks:[1,1,1],bag:{twin}}});
    const mark=(await snap()).room.enemies.find(e=>e.role==="mark");
    await send("placePlayer",mark.x+(mark.x<480?66:-66),mark.y);
    await page.keyboard.press("e");
    await page.waitForFunction(id=>window.__ISAAC_E2E__.snapshot().room.enemies.find(e=>e.id===id).hp<48,mark.id);
    const hp=(await snap()).room.enemies.find(e=>e.id===mark.id).hp;
    assert.ok(Math.abs(hp-23.409)<.025,"twin "+twin+" left "+hp);
    baseHP??=hp;
    assert.ok(Math.abs(hp-baseHP)<1e-6,"splitting shots should not lower spell damage");
    console.log("PASS storm spell damage, twin",twin,"hp",hp.toFixed(2));
  }
  await reset({hero:"frost"});
  const mark=(await snap()).room.enemies.find(e=>e.role==="mark");
  await send("placePlayer",mark.x+(mark.x<480?67:-67),mark.y);
  await page.keyboard.press("q");
  const target=s=>s.room.enemies.find(e=>e.id===mark.id);
  const frozen=target(await snap());
  assert.ok(frozen.frozenUntil>0);
  const key=mark.x<480?"ArrowLeft":"ArrowRight";
  await page.keyboard.down(key);
  await page.waitForFunction(id=>window.__ISAAC_E2E__.snapshot().room.enemies.find(e=>e.id===id).hp<=19.7,mark.id);
  await page.keyboard.up(key);
  const current=target(await snap());
  assert.ok(current.frozenUntil>=frozen.frozenUntil);
  console.log("PASS long freeze retained",current.frozenUntil-frozen.frozenUntil);
  await reset({kind:"story",trial:undefined,stage:232});
  const first=await snap();
  assert.equal(first.station.hazard,"blight");
  assert.equal(first.station.goal,"purge");
  const harm=async list=>page.evaluate(ids=>Promise.all(ids.map(id=>window.__ISAAC_E2E__.damageEntity(id,9999))),list.map(e=>e.id));
  await harm(first.room.enemies.slice(0,3));
  await page.waitForFunction(()=>window.__ISAAC_E2E__.snapshot().room.enemies.some(e=>e.kind==="summon"));
  await harm((await snap()).room.enemies.filter(e=>e.alive&&e.kind==="summon"));
  await harm((await snap()).room.enemies.filter(e=>e.alive));
  await page.waitForFunction(()=>window.__ISAAC_E2E__.snapshot().room.enemies.filter(e=>e.kind==="summon").length===2);
  const second=await snap();
  assert.equal(second.mission.progress,0);
  assert.equal(second.room.hostilesAlive,1);
  assert.equal(second.mission.markers.some(m=>m.type==="gate"),false);
  console.log("PASS cocoon arrival precedes wave transition");
});
