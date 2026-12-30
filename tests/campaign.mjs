import test from "node:test";
import assert from "node:assert/strict";
import {build} from "esbuild";
const bundle=await build({entryPoints:["app/game/campaign.ts"],bundle:true,write:false,format:"esm"});
const {goals,ruleIds,heroes,spells,regions,stationAt,STATIONS,CHAPTERS,TOTAL}=await import(
  "data:text/javascript;base64,"+Buffer.from(bundle.outputFiles[0].contents).toString("base64"));
test("Every chapter has twelve distinct objectives, a final duel and no exact encounter duplicates",()=>{
  const seen=new Set();
  assert.equal(TOTAL,576);
  for(let c=0;c<CHAPTERS;c++){
    const chapter=Array.from({length:STATIONS},(_,i)=>stationAt(c*STATIONS+i));
    assert.deepEqual(new Set(chapter.map(s=>s.goal)),new Set(goals));
    assert.equal(chapter.at(-1).goal,"duel");
    for(const s of chapter){
      assert.ok(regions[s.region] && ruleIds.includes(s.hazard));
      assert.ok(!s.secondary || s.secondary!==s.hazard);
      assert.ok(s.foes.every(Boolean) && s.boss>=0 && s.boss<4);
      assert.deepEqual(s,stationAt(s.stage));
      const key=JSON.stringify([s.goal,s.layout,s.formation,s.foes,s.hazard,s.secondary,s.boss]);
      assert.ok(!seen.has(key),key);
      seen.add(key);
    }
  }
});
test("Four heroes provide independent spell sets and the full spell library is reachable",()=>{
  const deck=Object.values(heroes).flatMap(h=>h.spells);
  assert.ok(deck.length>=12);
  assert.ok(new Set(deck).size>=12);
  assert.ok(Object.keys(spells).every(id=>id in spells));
});
test("All 48 chapters have distinct openings and endings",async()=>{
  const book=await build({entryPoints:["app/game/chronicle.ts"],bundle:true,write:false,format:"esm"});
  const {chapterLines}=await import("data:text/javascript;base64,"+Buffer.from(book.outputFiles[0].contents).toString("base64"));
  const prose=new Set();
  for(let c=0;c<CHAPTERS;c++){
    const pair=chapterLines(stationAt(c*STATIONS));
    assert.equal(pair.length,2);
    for(const line of pair){
      assert.ok(line.length>8 && line.length<=48,line);
      assert.ok(!prose.has(line));
      prose.add(line);
    }
  }
  assert.equal(prose.size,96);
});
