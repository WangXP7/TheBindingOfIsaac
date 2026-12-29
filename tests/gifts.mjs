import assert from "node:assert/strict";
import {checkGame} from "./browser.mjs";
await checkGame(async ({page,send,snap,ready,click,shot,state})=>{
  await click("prepare");await click("mode-story");await click("choose-station");
  await click("hero-bloom");await click("depart");
  await state("playing");
  await send("setPlayerInvulnerable",true);
  await page.evaluate(async()=>{
    const api=window.__ISAAC_E2E__;
    for(let k=0;k<280;k++){
      const s=api.snapshot();
      if (s.phase!=="playing")return;
      await Promise.all(s.room.enemies.filter(e=>e.alive).map(e=>api.damageEntity(e.id,2000)));
      await new Promise(r=>setTimeout(r,60));
    }
  });
  await state("won");await click("continue");
  const offers=()=>page.locator(".offer-cards button").allInnerTexts();
  await page.getByTestId("gift-0").waitFor();
  const options=await offers();
  assert.equal(options.length,3);
  for(const [width,height] of [[1366,768],[390,844],[320,568],[568,320],[844,390]]){
    await page.setViewportSize({width,height});
    await page.waitForTimeout(170);
    await shot("draft-"+width);
    assert.ok(await page.getByTestId("claim").isVisible());
  }
  await page.setViewportSize({width:1366,height:768});
  await page.reload();await ready();
  await shot("with-save");
  await click("resume");await click("resume-story");
  await page.getByTestId("gift-0").waitFor();
  assert.deepEqual(await offers(),options,"reloading must not reroll offers");
  await click("gift-0");await click("claim");
  await state("playing");
  const next=await snap();
  assert.equal(next.config.stage,1);
  assert.equal(next.magic.ranks.reduce((a,b)=>a+b),4);
  await page.reload();await ready();await click("resume");await click("resume-story");
  await state("playing");
  const reloaded=await snap();
  assert.deepEqual(reloaded.magic.ranks,next.magic.ranks);
  assert.equal(reloaded.config.hero,"bloom");
  assert.equal(reloaded.config.stage,1);
  assert.equal(reloaded.health,next.health);
  await page.getByRole("button",{name:"旅途行囊"}).click();
  await state("paused");
  await shot("pack");
  await page.keyboard.press("Escape");
  await page.getByTestId("pause-overlay").waitFor();
  await page.getByRole("button",{name:"返回标题"}).click();
  await page.getByRole("button",{name:"确认返回标题"}).click();
  await state("title");await click("prepare");await click("choose-station");await click("depart");
  await page.getByTestId("fresh-expedition").waitFor();
  await click("resume-story");await state("playing");
  assert.deepEqual((await snap()).magic.ranks,next.magic.ranks);
  console.log("PASS draft persistence, progress checkpoint, pack, replace warning");
  const full={kind:"story",stage:11,hero:"storm",level:"normal",deck:["meteor","ghost","chain"],autoAim:true,
    cargo:{hp:7,bag:{heart:1,fury:2,tempo:1,gale:1,hourglass:2,twin:1,bolt:1,cinder:1,siphon:1,sanctum:1,lens:1},ranks:[3,2,4]}};
  await send("reset",{seed:"TREASURE",config:full});
  await page.waitForFunction(()=>window.__ISAAC_E2E__.snapshot().room.bossHealth>0);
  const buffed=await snap();
  assert.equal(buffed.stats.projectiles,2);
  assert.equal(buffed.health,7);
  assert.equal(buffed.stats.maxHealth,10);
  assert.equal(buffed.magic.ward,true);
  assert.equal(buffed.magic.maximum[0],7560);
  const boss=buffed.room.enemies.find(e=>e.isBoss);
  await send("damageEntity",boss.id,4000);
  await state("won");await shot("chapter-end");await click("continue");await state("playing");
  assert.equal((await snap()).config.stage,12);
  assert.equal((await snap()).stats.projectiles,1);
  assert.equal((await snap()).health,8);
  console.log("PASS chapter boundary, blessing stats reset");
});
