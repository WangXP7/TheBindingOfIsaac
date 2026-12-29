import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import { files, live, origin, source } from "../build/pages.mjs";
import { executablePath, out } from "./browser.mjs";

const online = process.argv.includes("--live");
const label = online?"live":"staged";
const expected = new URL(live);
const mime={html:"text/html; charset=utf-8",mp3:"audio/mpeg",js:"text/javascript",svg:"image/svg+xml",png:"image/png",webp:"image/webp",json:"application/json",txt:"text/plain"};
await mkdir(out, {recursive:true});
const browser = await chromium.launch({executablePath,headless:true,args:["--enable-unsafe-swiftshader"]});

async function check(mobile){
  const ctx = await browser.newContext({
    viewport:mobile?{width:390,height:844}:{width:1440,height:900},hasTouch:mobile,isMobile:mobile,serviceWorkers:"block",
  });
  try {
    const p = await ctx.newPage(), errors=[];
    const click=id=>mobile?p.getByTestId(id).tap():p.getByTestId(id).click();
    const button=name=>p.getByRole("button",{name,exact:true});
    const state=s=>p.locator('[data-phase="'+s+'"]').waitFor();
    const shot=n=>p.screenshot({path:out+"/"+label+"-"+n+".png"});
    p.setDefaultTimeout(35000);
    p.on("pageerror", e=>errors.push(e.message));
    p.on("console", m=>{if(m.type()==="error")errors.push(m.text().slice(0,175));});
    p.on("response", r=>{if(r.status()>=400) errors.push(r.status()+" "+r.url().slice(0,130));});
    // In preflight, intercept only the built subpath. In live mode there is
    // no route interception and no browser cache from earlier test runs.
    if(!online) await p.route(live+"**", async route=>{
      const path=new URL(route.request().url()).pathname.slice(expected.pathname.length)||"index.html";
      const body=files.get(path);
      if(!body)return route.fulfill({status:404,body:"file not in release: "+path});
      return route.fulfill({body, contentType:mime[path.split(".").pop()]});
    });
    // This taps the two real Web Audio buses immediately before the speaker.
    // Do not mock the context, the decoded tracks, playback or the game.

    await p.addInitScript(()=>{
      window.__mix={voices:[], peak:0, rms:0, musicRMS:0, seconds:0};
      const bound=new WeakSet();
      const connect=AudioNode.prototype.connect;
      const start=AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start=function(...args){
        if(this.loop)window.__mix.voices.push([this.buffer.duration,this.loopStart,this.loopEnd]);
        return start.apply(this,args);
      };
      AudioNode.prototype.connect=function(to,...args) {
        const ret=connect.call(this,to,...args);
        if(to instanceof AudioDestinationNode && !bound.has(this)) {
          const ctx=this.context;bound.add(this);
          const i=window.__mix.tracks?.length || 0;
          if(!window.__mix.tracks)window.__mix.tracks=[];
          window.__mix.tracks.push(0);
          const meter=ctx.createAnalyser();meter.fftSize=2048;
          connect.call(this,meter);
          const data=new Float32Array(meter.fftSize);
          function sample(){
            if(ctx.state==='closed')return;
            meter.getFloatTimeDomainData(data);
            const rms=Math.sqrt(data.reduce((n,x)=>n+x*x,0)/data.length);
            window.__mix.tracks[i]=rms;
            if(i===0){window.__mix.musicRMS=rms;window.__mix.peak=Math.max(rms,window.__mix.peak);window.__mix.seconds=ctx.currentTime}
            requestAnimationFrame(sample);
          }
          requestAnimationFrame(sample);
        }
        return ret;
      };
    });
    const response=await p.goto(mobile&&online?origin:live,{waitUntil:"domcontentloaded",timeout:60000});
    assert.equal(response.status(),200);
    await p.waitForURL(live);
    await state("title");
    assert.equal(await p.locator('meta[name="revision"]').getAttribute('content'),source);
    assert.equal(await p.evaluate(()=>typeof window.__ISAAC_E2E__),"undefined");
    const audible=async end=>{
      await p.waitForFunction(end=>Math.abs(window.__mix.voices.at(-1)?.[2]-end)<.011,end);
      // Wait beyond the old voice's fade-out, then read fresh samples.
      await p.waitForTimeout(1400);
      await p.waitForFunction(()=>window.__mix.musicRMS>.0002);
      const mix=await p.evaluate(()=>({rms:window.__mix.musicRMS,loop:window.__mix.voices.at(-1)}));
      assert.ok(mix.loop[1]>0 && mix.loop[1]<mix.loop[2] && mix.loop[2]<=mix.loop[0]);
      console.log(label, mobile?"mobile":"desktop", "loop",mix.loop[2].toFixed(2),"s · rms",mix.rms.toFixed(5));
    };
    await shot(mobile?"phone-title":"desktop-title");
    await click("start-button");await state("playing");await audible(123.82);
    const area=await p.locator(".game-stage canvas").boundingBox();
    assert.ok(area&&area.width>=300&&area.x>0);
    if(mobile){
      const point=async(name,id,frac=.5)=>{
        const b=await p.getByTestId(name).boundingBox();
        assert.ok(b && b.y>=area.y+area.height-2);
        return {x:b.x+frac*b.width,y:b.y+b.height/2,id};
      };
      const c=await ctx.newCDPSession(p);
      const fingers=[await point("move-stick",1,.78),await point("shoot-right",2)];
      await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:fingers});
      fingers.push(await point("cast-1",3));
      await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:fingers});
      await p.locator('[data-testid="cast-1"]:disabled').waitFor();
      await p.waitForTimeout(330);
      await shot("phone-cast");
      await c.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
      await button("暂停游戏").tap();
    }else{
      await p.keyboard.down("ArrowRight");await p.keyboard.down("a");
      await p.waitForTimeout(340);
      await p.keyboard.up("ArrowRight");await p.keyboard.up("a");
      await p.keyboard.press("e");await p.locator('[data-testid="cast-1"]:disabled').waitFor();
      await shot("classic");
      await p.keyboard.press("p");
    }
    await p.getByTestId("pause-overlay").waitFor();
    await button("继续下潜").click();await state("playing");
    await p.keyboard.press("m");await button("开启声音").waitFor();
    await p.waitForFunction(()=>window.__mix.musicRMS<.000001);
    await p.keyboard.press("m");await button("静音").waitFor();
    await p.waitForFunction(()=>window.__mix.musicRMS>.0002);
    assert.ok(await p.evaluate(()=>window.__mix.tracks.length>=2 && document.documentElement.scrollWidth<=innerWidth+1));
    if(!mobile){
      for(const [zone,goal,end] of [[1,"purge",107.93],[3,"purge",107.60],[2,"duel",87.77]]){
        await button("暂停游戏").click();await button("返回标题").click();await button("确认返回标题").click();
        await state("title");await click("prepare");await click("mode-trial");await click("trial-zone-"+zone);await click("trial-"+goal);
        await click("choose-station");await click("hero-bloom");await click("level-relaxed");
        if(await p.getByTestId("auto-aim").getAttribute("aria-checked")!=="true")await click("auto-aim");
        await click("depart");await state("playing");await audible(end);
        await p.getByTestId("objective").waitFor();
        await click("cast-0");await p.locator('[data-testid="cast-0"]:disabled').waitFor();
        await p.waitForTimeout(360);await shot("theme-"+zone);
      }
    }
    await p.goto(live+"?e2e=1",{waitUntil:"domcontentloaded"});
    await state("title");
    assert.equal(await p.evaluate(()=>typeof window.__ISAAC_E2E__),"undefined");
    assert.equal(await p.locator(".audio-error").count(),0);
    assert.deepEqual(errors,[]);
    console.log("PASS",label,mobile?"phone controls and pause":"desktop trial, controls and cues","mute/restore and no debug API");
  } finally { await ctx.close(); }
}

try{
  await check(false);
  await check(true);
}finally{await browser.close();}
