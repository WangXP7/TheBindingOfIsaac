// Integration test of the real scene. This uses the local test bridge to
// position the hero and resolve hits, NOT an unassisted playthrough.
import assert from "node:assert/strict";
import { checkGame } from "./browser.mjs";
const goals=["purge","runes","courier","hunt","siege","harvest","duel","capture","escort","dodge","beacon","eclipse"];
await checkGame(async({page,click,snap,send,shot,state})=>{
  await click("start-button");
  for(const trial of goals) {
    const stage=["purge","beacon","runes","capture","courier","hunt","escort","dodge","siege","harvest","eclipse","duel"].indexOf(trial);
    const config={kind:"trial",stage,trial,hero:"ember",level:"normal",deck:["blade","ghost","prism"]};
    await send("reset",{config,seed:"ORBIT-05"});
    await send("setPlayerInvulnerable",true);
    await state("playing");
    await page.waitForFunction(()=>window.__ISAAC_E2E__.snapshot().mission.time>100);
    if (trial==="siege"||trial==="purge"||trial==="duel") {
      const result=await page.evaluate(async()=>{
        const api=window.__ISAAC_E2E__;
        let gates;
        for(let i=0;i<220;++i) {
          const s=api.snapshot();
          if(s.mission.markers.some(m=>m.type==="gate")) gates=s.mission.markers.filter(m=>m.type==="gate");
          if(s.room.enemies.length) return s.room.enemies.map((e,j)=>Math.hypot(e.x-gates[j].x,e.y-gates[j].y));
          await new Promise(r=>requestAnimationFrame(r));
        }
        return null;
      });
      assert.ok(result?.length && result.every(n=>n<9),trial+" missed spawn warning: "+result);
    }
    await shot("session-"+trial);
    const finish=await page.evaluate(async()=>{
      const api=window.__ISAAC_E2E__;
      for(let i=0;i<1900;i++){
        const s=api.snapshot();
        if (s.phase!=="playing"||s.mission.time>85000)return s;
        const target=s.mission.markers.find(m=>["boat","soul","rune","home","seed","zone","moon"].includes(m.type)&&(m.active||["boat","moon"].includes(m.type)));
        const jobs=[];
        if(target)jobs.push(api.placePlayer(target.x,target.y));
        for(const e of s.room.enemies) if(e.alive)jobs.push(api.damageEntity(e.id,5000));
        await Promise.all(jobs.length?jobs:[new Promise(r=>setTimeout(r,70))]);
      }
      return api.snapshot();
    });
    assert.equal(finish.phase,"won",trial+": "+JSON.stringify(finish.mission).slice(0,300));
    assert.equal(finish.run.roomsCleared,1);
    assert.equal(finish.room.floorExit,undefined);
    assert.equal(finish.mission.outcome,"won");
    assert.equal(finish.mission.markers.length,0);
    assert.equal(finish.run.bossesDefeated,trial==="duel"?1:0);
    await page.getByTestId("win-overlay").waitFor();
    console.log("PASS",trial,finish.mission.progress,finish.mission.total,finish.run.elapsedMs);
  }
  const record=await page.evaluate(()=>JSON.parse(localStorage.getItem("tearfall.star.2")));
  assert.equal(record.trials.length,12);
  assert.equal(record.wins,12);
  const config={kind:"trial",stage:1,trial:"beacon",hero:"storm",level:"normal",deck:["blade","ghost","prism"]};
  await send("reset",{seed:"BEACON-LOSS",config});
  await send("setPlayerInvulnerable",true);
  await page.waitForFunction(()=>window.__ISAAC_E2E__.snapshot().phase==="dead",null,{timeout:80000});
  assert.equal((await snap()).mission.outcome,"lost");
  console.log("PASS beacon loss, 12 distinct first clears");
},{viewport:{width:960,height:600}});
