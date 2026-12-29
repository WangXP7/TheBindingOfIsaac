import assert from "node:assert/strict";
import {checkGame} from "./browser.mjs";

await checkGame(async({page,send,click,shot,snap,state,ready})=>{
  await click("prepare");
  await click("mode-story");
  assert.equal(await page.getByTestId("choose-station").isEnabled(),true);
  await click("station-1");
  assert.equal(await page.getByTestId("choose-station").isEnabled(),false);
  await click("station-0");
  await shot("journey-story");
  await click("choose-station");
  await click("hero-bloom");
  await click("auto-aim");
  await click("depart");
  await state("playing");
  assert.equal((await snap()).station.goal,"purge");
  await send("setPlayerInvulnerable",true);
  await page.evaluate(async()=>{
    const api=window.__ISAAC_E2E__;
    for(let k=0;k<260;k++){
      const s=api.snapshot();
      if(s.phase!=="playing") return;
      await Promise.all(s.room.enemies.filter(e=>e.alive).map(e=>api.damageEntity(e.id,999)));
      await new Promise(r=>setTimeout(r,80));
    }
  });
  await state("won");
  await shot("journey-earned");
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("tearfall.star.2")).nextStage),1);
  await page.reload();await ready();
  await click("prepare");
  assert.equal(await page.getByTestId("station-1").getAttribute("aria-pressed"),"true");
  await click("mode-trial");await click("trial-duel");await click("trial-zone-3");
  await shot("journey-duel");await click("choose-station");
  assert.equal(await page.getByTestId("hero-bloom").getAttribute("aria-pressed"),"true");
  await click("depart");
  await state("playing");
  assert.equal((await snap()).station.boss,3);
  await page.waitForFunction(()=>window.__ISAAC_E2E__.snapshot().room.bossHealth>0);
  await send("damagePlayer",100,{bypassIFrames:true});
  await state("dead");
  await click("show-chart");
  await click("mode-daily");await click("choose-station");await click("depart");
  await state("playing");
  const daily=await snap();
  assert.equal(daily.config.kind,"daily");assert.equal(daily.seed,"STAR-"+daily.config.day);
  assert.equal(daily.station.stage,daily.config.day%576);
  await send("damagePlayer",100,{bypassIFrames:true});
  await state("dead");
  await click("show-chart");await click("mode-endless");await click("choose-station");await click("depart");
  await state("playing");assert.equal((await snap()).config.kind,"endless");
  console.log("PASS chapter locks, reload/resume, trial region, daily seed, endless");
});
