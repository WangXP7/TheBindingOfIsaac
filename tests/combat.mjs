import assert from "node:assert/strict";
import { checkGame } from "./browser.mjs";
const loadouts = {
  ember:["meteor","blade","comet"], frost:["frost","prism","ghost"],
  storm:["chain","void","nova"], bloom:["vine","aegis","phoenix"],
};

await checkGame(async ({page,snap,click,send,shot,state}) => {
  await click("start-button");
  await send("reset",{seed:"STAR-CLEAR",config:{kind:"trial",trial:"dodge",stage:7,
    hero:"storm",deck:loadouts.storm,level:"normal"}});
  await page.waitForFunction(()=>window.__ISAAC_E2E__.snapshot().bullets.length>=4);
  const count=await snap();
  await page.keyboard.press("Space");
  const cleared=await snap();
  assert.equal(cleared.bullets.length,0,"all enemy bullets must be removed on nova");
  console.log("nova: cleared all",count.bullets.length,"bullets");
  for (const [hero,deck] of Object.entries(loadouts)) {
    await send("reset",{seed:"DEEPS-14",config:{hero,deck,kind:"classic",stage:0,level:"normal"}});
    const opening = await snap();
    assert.equal(opening.magic.casts,0);
    assert.equal(opening.config.hero,hero);
    const {x,y,key}=opening.room.doors[0].approach;
    await send("placePlayer",x,y);
    await page.keyboard.down(key);
    await page.waitForFunction(old => window.__ISAAC_E2E__.snapshot().room.id!==old,opening.room.id);
    await page.keyboard.up(key);
    const initial = await snap();
    assert.ok(initial.room.hostilesAlive>0);
    const foe = initial.room.enemies.find(e=>e.alive);
    await send("placePlayer",foe.x+(foe.x<480?70:-70),foe.y);
    for(const key of ["q","q","e","Space","1","2","3"])await page.keyboard.press(key);
    assert.equal((await snap()).magic.casts,3,"cooldown prevents repeats");
    await page.waitForTimeout(440);
    await shot("volley-"+hero);
    await page.keyboard.press("Escape");
    await state("paused");
    const frozen=await snap();
    assert.ok(frozen.magic.cooldowns.every(t=>t>0));
    await page.waitForTimeout(260);
    assert.deepEqual((await snap()).magic,frozen.magic);
    await page.keyboard.press("Escape");
    await state("playing");
    await page.waitForTimeout(580);
    const after=await snap();
    assert.ok(after.magic.cooldowns[1]<frozen.magic.cooldowns[1]);
    assert.ok(after.run.kills>0 || after.room.enemies.some(e=>e.hp<e.maxHp),hero+" should hit a target");
    console.log(hero, deck.join("/"), "casts",after.magic.casts,"kills",after.run.kills);
  }
});
