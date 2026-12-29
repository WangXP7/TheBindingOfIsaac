import { build } from "esbuild";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const dir = "outputs/ascension";
const assets = {};
for (const folder of ["art", "audio", "scenes"]) {
  for (const file of (await readdir("public/" + folder)).sort()) {
    const kind = file.endsWith(".mp3") ? "audio/mpeg" : file.endsWith(".svg") ? "image/svg+xml" : file.endsWith(".webp") ? "image/webp" : "";
    if (!kind) continue;
    const path = "/" + folder + "/" + file;
    assets[path] = "data:" + kind + ";base64," + (await readFile("public" + path)).toString("base64");
  }
}
const js = await build({
  stdin: {
    contents: `import {createRoot} from "react-dom/client";
      import GameClient from "./app/game/GameClient";
      createRoot(document.getElementById("app")).render(<GameClient/>);`,
    loader: "tsx", resolveDir: process.cwd(),
  },
  jsx: "automatic", bundle: true, write: false, platform: "browser", target: "es2020",
  minify: true, legalComments: "inline", define: { "process.env.NODE_ENV": '"production"' },
});
const css = await readFile("app/globals.css", "utf8");
const notices = await readFile("public/licenses.txt", "utf8");
const html = `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no">
<meta name="theme-color" content="#070d1b"><title>TEARFALL 泪渊 — 沉月圣堂</title>
<link rel="icon" href="${assets["/art/mark.svg"]}">
<style>${css}</style></head><body><div id="app"></div>
<script type="text/plain" id="third-party-notices">${notices.replaceAll(/<\/script/gi, "<\\/script")}</script>
<script>window.__TEARFALL_ASSETS__=${JSON.stringify(assets)};</script>
<script>${js.outputFiles[0].text.replaceAll(/<\/script/gi, "<\\/script")}</script></body></html>`;
await mkdir(dir, { recursive: true });
await writeFile(join(dir, "TEARFALL.html"), html);
console.log(`Offline edition: ${dir}/TEARFALL.html (${(Buffer.byteLength(html) / 1048576).toFixed(2)} MiB)`);
