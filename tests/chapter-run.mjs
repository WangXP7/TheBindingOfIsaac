// Optional hands-off browser playtest: read-only snapshots, UI clicks and
// keyboard input only. No seeded restart, invulnerability or assisted damage.
import assert from "node:assert/strict";
import {checkGame} from "./browser.mjs";

const center={x:480,y:320};
const delta=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
const moves=["d","ds","s","sa","a","aw","w","wd",""].map((key,i)=>({
  key,x:key?Math.cos(i*Math.PI/4):0,y:key?Math.sin(i*Math.PI/4):0,
}));
const closest=(p,points)=>points.sort((a,b)=>delta(p,a)-delta(p,b))[0];
function clear(a,b,rocks,r=48){
  for(const o of rocks){
    const x=b.x-a.x,y=b.y-a.y;
    const t=Math.max(0,Math.min(1,((o.x-a.x)*x+(o.y-a.y)*y)/(x*x+y*y||1)));
    if(Math.hypot(a.x+x*t-o.x,a.y+y*t-o.y)<r)return false;
  }
  return true;
}
function target(s,foes){
  const markers=s.mission.markers,p=s.player;
  const primary=markers.find(m=>["rune","seed","home","zone"].includes(m.type)&&m.active)||
    markers.find(m=>m.type==="boat"||m.type==="moon")||closest(p,markers.filter(m=>m.type==="soul"));
  if(primary)return {...primary,range:primary.type==="moon"?70:primary.type==="boat"?40:primary.type==="zone"?46:16};
  if(s.station.goal==="beacon")return {...center,range:55};
  const prey=closest(p,foes.filter(e=>["mark","pylon"].includes(e.role)))||closest(p,foes);
  if(prey)return {...prey,range:prey.isBoss?175:125};
  return {...center,range:s.station.goal==="dodge"?120:47};
}
function steer(s,foes,last){
  const p=s.player,markers=s.mission.markers,rocks=s.obstacles;
  let goal=target(s,foes);
  if(!clear(p,goal,rocks,45)){
    const choices=rocks.flatMap(o=>moves.slice(0,8).map(d=>({x:o.x+d.x*71,y:o.y+d.y*71})))
      .filter(n=>delta(n,p)>17&&clear(p,n,rocks,44));
    const cost=n=>delta(p,n)+delta(n,goal)+(clear(n,goal,rocks,43)?0:180);
    const via=choices.sort((a,b)=>cost(a)-cost(b))[0];
    if(via)goal={...via,range:7};
  }
  let best=-Infinity,wanted="";
  for(const m of moves){
    let score=m.key===last?3:0;
    for(const t of [.1,.25,.44]){
      const n={x:p.x+s.stats.moveSpeed*m.x*t,y:p.y+s.stats.moveSpeed*m.y*t};
      const wall=Math.min(n.x-69,891-n.x,n.y-69,571-n.y);
      if(wall<0)score+=wall*3;
      for(const o of rocks){
        const d=delta(n,o);
        if(d<47)score-=Math.max(0,Math.min(46,delta(p,o))-d)*9;
      }
      for(const e of foes){
        const d=delta(n,{x:e.x+e.vx*Math.min(t,.27),y:e.y+e.vy*Math.min(t,.27)})-(e.isBoss?62:40);
        score-=Math.max(0,24-d)*5;
        if(e.state==="windup"&&Math.abs((n.x-e.x)*e.aimY-(n.y-e.y)*e.aimX)<57)score-=45;
      }
      for(const b of s.bullets){
        const d=delta(n,{x:b.x+b.vx*t,y:b.y+b.vy*t});
        score-=Math.max(0,43-d)*9;
      }
      for(const mark of markers){
        if(mark.type==="meteor")score-=Math.max(0,86-delta(n,mark))*6;
      }
      const d=delta(n,goal);
      score-=Math.max(0,d-goal.range)*.6+Math.max(0,goal.range-d)*.028;
    }
    if(score>best){best=score;wanted=m.key;}
  }
  return wanted;
}

await checkGame(async({page:p,snap,click,state,shot})=>{
  await click("prepare");await click("mode-story");await click("choose-station");await click("hero-ember");
  await click("level-normal");await click("auto-aim");
  for(const [i,id] of ["chain","ghost","blade"].entries()){
    await click("slot-"+i);await click("equip-"+id);await click("confirm-spell");
  }
  await click("depart");await state("playing");
  let held="",seconds=0,kills=0,damage=0,casts=0;
  const press=async keys=>{
    for(const key of held)if(!keys.includes(key))await p.keyboard.up(key);
    for(const key of keys)if(!held.includes(key))await p.keyboard.down(key);
    held=keys;
  };
  let priorStage=-1,attempt=0,photo=false,previous=-1,stall=0;
  const start=Date.now();
  while(Date.now()-start<1800000){
    const s=await snap();
    if(s.phase==="won"||s.phase==="dead"){
      await press("");
      const r=s.run;
      seconds+=r.elapsedMs/1000;kills+=r.kills;damage+=r.damageTaken;casts+=s.magic.casts;
      console.log(s.phase,s.station.goal,(r.elapsedMs/1000).toFixed(1)+"s",s.health+"hp",r.kills+" kills",s.magic.casts+" spells",s.mission.detail);
      if(s.phase==="dead"){
        if(++attempt>3)throw Error("could not pass "+s.station.goal);
        await click("restart-button");await state("playing");photo=false;previous=-1;continue;
      }
      if(s.config.stage===11){
        await shot("pilot-victory");await click("continue");await state("playing");
        const next=await snap();
        assert.equal(next.config.stage,12);
        assert.equal(next.health,next.stats.maxHealth);
        assert.deepEqual(next.magic.ranks,[1,1,1]);
        console.log("CHAPTER COMPLETE",{seconds,kills,damage,casts});return;
      }
      await click("continue");await p.getByTestId("claim").waitFor();
      const options=await p.locator(".offer-cards button").allInnerTexts();
      const order=["双月","爆燃","灼痕","心火","烙炎","振羽","星砂","连锁","甘露","镜海","双影"];
      if(s.health<=3)order.unshift("甘露");
      const choice=order.map(k=>options.findIndex(o=>o.includes(k))).find(i=>i>=0)??0;
      console.log("choose",options[choice]?.replaceAll("\n"," "));
      await click("gift-"+choice);await click("claim");await state("playing");continue;
    }
    if(s.phase!=="playing")throw Error(s.phase);
    if(s.config.stage!==priorStage){
      console.log("arrive",s.config.stage+1,s.station.goal,s.station.hazard,s.stats.damage,s.health,s.config.deck);
      priorStage=s.config.stage;photo=false;attempt=0;previous=-1;
    }
    if(!photo&&s.run.elapsedMs>3200){await shot("pilot-"+s.station.goal);photo=true;}
    if(s.mission.progress!==previous){previous=s.mission.progress;stall=s.run.elapsedMs;}
    if(s.run.elapsedMs-stall>60000 || s.run.elapsedMs>185000){
      await shot("pilot-stall");
      throw Error(JSON.stringify([s.station.goal,s.mission,s.player,s.obstacles,s.room.hostilesAlive]));
    }
    const foes=s.room.enemies.filter(e=>e.alive);
    const direction=steer(s,foes,held);
    if(direction!==held)await press(direction);
    if(foes.length||s.bullets.length){
      for(let i=0;i<3;i++)if(!s.magic.cooldowns[i])await p.keyboard.press(["q","e","Space"][i]);
    }
    await p.waitForTimeout(66);
  }
  throw Error("playtest timed out");
});
