import assert from "node:assert/strict";
import {checkGame} from "./browser.mjs";

const key=k=>"tearfall.voyage.2."+k;
const get=(p,k)=>p.evaluate(key=>localStorage.getItem(key),key(k));
const resume=async(p,k)=>{
  await p.getByTestId("resume").click();
  await p.getByTestId("resume-"+k).click();
};
const idle=p=>p.waitForFunction(()=>window.__ISAAC_E2E__?.snapshot().ready);
await checkGame(async({page:p,click,ready,state,send,snap})=>{
  // Two simultaneous drafts at different stations. A preview reached via
  // "replace" must not replace the reward associated with the results screen.
  await p.evaluate(()=>{
    const plan={kind:"endless",hero:"bloom",deck:["vine","aegis","phoenix"],level:"normal",
      stage:42,cargo:{bag:{},hp:7,ranks:[1,1,1]}};
    localStorage.setItem("tearfall.voyage.2.endless",JSON.stringify({plan,offer:{seed:"TEST-E",luck:false}}));
  });
  const pending=await get(p,"endless");
  await click("prepare");await click("mode-story");await click("choose-station");await click("hero-ember");await click("depart");
  await state("playing");await send("setPlayerInvulnerable",true);
  await p.evaluate(async()=>{
    const api=window.__ISAAC_E2E__;
    for(let i=0;i<220 && api.snapshot().phase==="playing";i++){
      await Promise.all(api.snapshot().room.enemies.filter(e=>e.alive).map(e=>api.damageEntity(e.id,999)));
      await new Promise(r=>setTimeout(r,80));
    }
  });
  await state("won");
  await click("show-chart");await click("choose-station");await click("depart");
  await click("resume-endless");
  const offer=p.locator(".offer-sheet");
  await offer.waitFor();assert.match(await offer.innerText(),/芙萝/);
  await p.keyboard.press("Escape");await click("continue");
  await offer.waitFor();assert.match(await offer.innerText(),/莱娅/);
  assert.equal(await get(p,"endless"),pending);
  console.log("PASS reward stays tied to the result after previewing the other slot");
  const other=await p.context().newPage();
  try{
    await other.goto(p.url());await idle(other);await resume(other,"story");
    await other.getByTestId("claim").click();
    await other.waitForFunction(()=>window.__ISAAC_E2E__.snapshot().phase==="playing");
    const advanced=await get(other,"story");assert.equal(JSON.parse(advanced).plan.stage,1);
    await click("claim");await p.getByTestId("save-conflict").waitFor();
    assert.equal(await get(p,"story"),advanced);
    await click("conflict-home");await state("title");await resume(p,"story");await state("playing");
    assert.equal((await snap()).config.stage,1);
    console.log("PASS stale tab refused; title reads the new checkpoint");
  }finally{await other.close();}
  await p.reload();await ready();await resume(p,"endless");await click("claim");await state("playing");
  assert.equal((await snap()).config.stage,43);
  const second=await p.context().newPage();
  try{
    await second.goto(p.url());await idle(second);await resume(second,"endless");
    await second.waitForFunction(()=>window.__ISAAC_E2E__.snapshot().phase==="playing");
    const newer=await get(second,"endless");
    await p.bringToFront();
    if((await snap()).phase==="paused")await p.keyboard.press("Escape");
    await state("playing");await send("damagePlayer",999,{bypassIFrames:true});
    await p.getByTestId("save-conflict").waitFor();
    assert.equal(await get(p,"endless"),newer);
    console.log("PASS dying in a stale endless tab cannot delete the new checkpoint");
  }finally{await second.close();}
  await p.reload();await ready();
  await p.evaluate(()=>{
    const set=Storage.prototype.setItem;
    Storage.prototype.setItem=function(k,v){
      if(k.startsWith("tearfall."))throw new DOMException("quota","QuotaExceededError");
      return set.call(this,k,v);
    };
  });
  await resume(p,"story");await state("playing");await send("damagePlayer",999,{bypassIFrames:true});
  await state("dead");await p.locator(".result .storage-warning").waitFor();
  console.log("PASS quota failure warns at settlement and play remains available");
});
