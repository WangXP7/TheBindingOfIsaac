import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";

export const out = "outputs/ascension/qa";
export const edge = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
export const executablePath = process.env.BROWSER_PATH || (existsSync(edge) ? edge : undefined);
export async function checkGame(test, options={}) {
  const url = new URL(process.env.GAME_URL || pathToFileURL(resolve("outputs/ascension/TEARFALL.html")));
  url.searchParams.set("e2e", "1");
  assert.ok(["localhost", "127.0.0.1", "[::1]", ""].includes(url.hostname), "Local test only");
  await mkdir(out, {recursive:true});
  const browser = await chromium.launch({ executablePath, headless:true, args:["--enable-unsafe-swiftshader"] });
  const errors = [];
  try {
    const context = await browser.newContext({ viewport:{width:1366,height:768}, ...options });
    const page = await context.newPage();
    page.on("pageerror", error=>errors.push(error.stack?.slice(0,500) || error.message));
    page.on("console", entry=>{ if(entry.type()==="error") errors.push(entry.text().slice(0,250)); });
    page.setDefaultTimeout(18000);
    const snap = ()=>page.evaluate(()=>window.__ISAAC_E2E__.snapshot());
    const click = testId=>page.getByTestId(testId).click();
    const send = (method,...args)=>page.evaluate(([m,a])=>window.__ISAAC_E2E__[m](...a),[method,args]);
    const ready = ()=>page.waitForFunction(()=>window.__ISAAC_E2E__?.snapshot().ready);
    const shot = name=>page.screenshot({path:out+"/"+name+".png"});
    const state = phase=>page.waitForFunction(v=>window.__ISAAC_E2E__.snapshot().phase===v,phase);
    await page.goto(url.href);
    await ready();
    await test({page,snap,click,send,ready,shot,state});
    assert.deepEqual(errors, []);
  } catch (error) {
    if(errors.length)console.error(errors.slice(0,4));
    throw error;
  } finally { await browser.close(); }
}
