import assert from "node:assert/strict";
import {checkGame} from "./browser.mjs";

await checkGame(async({page,click,snap,shot,send,state})=>{
  await click("start-button");await state("playing");
  const cdp=await page.context().newCDPSession(page);
  const touches=(type,...touchPoints)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints});
  const point=async(test,id,x=.5)=>{
    const b=await page.getByTestId(test).boundingBox();
    return {x:b.x+b.width*x,y:b.y+b.height/2,id};
  };
  const a=await point("move-stick",1,.80),b=await point("cast-0",2),c=await point("shoot-right",3);
  await touches("touchStart",a);
  await page.waitForFunction(()=>window.__ISAAC_E2E__.snapshot().input.moveX>.45);
  await touches("touchStart",a,c);
  await touches("touchStart",a,c,b);
  await page.waitForFunction(()=>window.__ISAAC_E2E__.snapshot().magic.casts===1);
  const mult=await snap();
  assert.ok(mult.input.moveX>.45&&mult.input.shootX>.8);
  await touches("touchEnd");
  await page.waitForTimeout(240);
  assert.equal((await snap()).magic.casts,1);
  const status=await page.getByTestId("hud-health").ariaSnapshot();
  assert.match(status,/生命/);
  for(const [width,height] of [[390,844],[844,390],[800,780],[820,820],[740,750],[728,420],[568,320]]) {
    await page.setViewportSize({width,height});
    await send("reset",{seed:"TOUCH",config:{kind:"trial",stage:0,hero:"storm",trial:"purge",
      level:"relaxed",deck:["void","blade","ghost"],cargo:{hp:18,ranks:[2,2,3],bag:{heart:3}}}});
    await page.waitForTimeout(125);
    const bad=await page.evaluate(()=>{
      const targets=[".hearts",".counters",".navigation",".inventory",".hud-buttons",".stick",".shoot-pad",".magic-belt"].map(key=>[key,document.querySelector(key).getBoundingClientRect()]);
      return targets.flatMap(([key,a],i)=>targets.slice(i+1).map(([k,b])=>
        Math.min(a.right,b.right)-Math.max(a.x,b.x)>5&&Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y)>4?[key,k]:null).filter(Boolean));
    });
    await shot("controls-"+width);
    assert.deepEqual(bad,[],width+"x"+height+" overlapping "+JSON.stringify(bad));
  }
  console.log("PASS multi-touch, health accessible, HUD controls 7 touch viewports");
},{viewport:{width:390,height:844},hasTouch:true,isMobile:true});

await checkGame(async({page,click,send,snap,state})=>{
  await click("start-button");await state("playing");
  const pause=page.getByRole("button",{name:"暂停游戏"});
  await pause.focus();await page.keyboard.press("Space");await state("paused");
  assert.equal((await snap()).magic.casts,0);
  await page.keyboard.press("Escape");await state("playing");
  await send("placePlayer",480,69);
  await page.keyboard.down("d");await page.waitForTimeout(120);
  const from=(await snap()).player;
  await page.keyboard.press("3");await page.keyboard.up("d");
  assert.ok((await snap()).player.x>=from.x+154);
  await send("reset",{seed:"WALL"});
  await send("placePlayer",891,320);await page.keyboard.down("d");await page.waitForTimeout(150);
  await page.keyboard.press("3");await page.keyboard.up("d");
  assert.equal((await snap()).magic.casts,0);
  assert.equal((await snap()).magic.cooldowns[2],0);
  console.log("PASS keyboard focus, wall slide, no cost for blocked dash");
});
