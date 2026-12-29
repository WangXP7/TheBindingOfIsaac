/**
 * Local-only by default. --publish is an explicit, non-forced fast-forward.
 * Only the tested HTML bundle and an allowlist of its public assets are shipped.
 */
import { css } from "./styles.mjs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { build } from "esbuild";

const origin = "https://wangxp7.github.io/TheBindingOfIsaac/";
const live = origin + "nocturne/";
const v1 = "429f2cd1617d8a8304f65fa9f776184f6bf2c341";
const git = (args, input) => execFileSync("git", ["-c", "safe.directory=" + process.cwd().replaceAll("\\", "/"), ...args],
  { input, encoding: "utf8", maxBuffer: 16 * 1024 * 1024, timeout: 90000 }).trim();
const digest = data => createHash("sha256").update(data).digest("hex");
const files = new Map();
const put = (path, bytes) => files.set(path, Buffer.from(bytes));
const source = git(["rev-parse", "HEAD"]);
const version = JSON.parse(readFileSync("package.json", "utf8")).version;
const bundle = await build({
  stdin: {
    loader: "tsx", resolveDir: process.cwd(),
    contents: `import {createRoot} from "react-dom/client";
      import GameClient from "./app/game/GameClient";
      createRoot(document.getElementById("app")).render(<GameClient/>);`,
  },
  jsx: "automatic", bundle: true, write: false, platform: "browser", target: "es2020",
  minify: true, legalComments: "inline", define: { "process.env.NODE_ENV": '"production"' },
});
const assets = {};
const scenes = ["nightfall","tidehall","amethyst","crucible","verdant","ember","frost","storm","bloom"];
for (const path of [...scenes.map(name=>"scenes/"+name+".webp"), "art/citadel.svg", "art/mark.svg", "art/overlook.svg", "art/tearfall.svg",
  "art/wayfarer.svg", "audio/pilgrimage.mp3", "audio/foley.mp3", "audio/bell.mp3", "audio/wildwood.mp3", "audio/foundry.mp3"]) {
  const bytes = readFileSync("public/" + path);
  put(path, bytes);
  assets["/" + path] = "./" + path + "?v=" + digest(bytes).slice(0, 12);
}
const js = "window.__TEARFALL_ASSETS__=" + JSON.stringify(assets) + ";\n" + bundle.outputFiles[0].text;
const entry = "tearfall-" + digest(js).slice(0, 12) + ".js";

put(entry, js);
put("cover.png", readFileSync("public/og.png"));
put("licenses.txt", readFileSync("public/licenses.txt"));
const title = "TEARFALL 泪渊 — 沉月圣堂";
const description = "四名旅人，十二道法术。潜入沉没的圣堂，守护灵舟，在风暴中点亮长夜。";
put("index.html", `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no">
<meta name="theme-color" content="#070d1b"><title>${title}</title>
<meta name="description" content="${description}"><meta property="og:description" content="${description}">
<meta name="version" content="${version}"><meta name="revision" content="${source}">
<link rel="icon" href="${assets["/art/mark.svg"]}"><link rel="canonical" href="${live}">
<meta property="og:title" content="${title}"><meta property="og:type" content="website">
<meta property="og:url" content="${live}"><meta property="og:image" content="${live}cover.png">
<meta property="og:image:width" content="1600"><meta property="og:image:height" content="900">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" as="image" href="${assets["/scenes/nightfall.webp"]}">
<style>${css}</style></head><body><div id="app"></div>
<noscript>请启用 JavaScript 以开始游戏。</noscript><script defer src="./${entry}"></script></body></html>\n`);
const hashes = Object.fromEntries([...files].map(([key, value])=>[key, digest(value)]));
put("release.json", JSON.stringify({version, source, entry, url: live, sha256: hashes}, null, 2) + "\n");
export { files, hashes, live, origin, source };

function makeTree(prefix, store) {
  const children = new Set(), entries = [];
  for (const [path, bytes] of store) {
    if (!path.startsWith(prefix)) continue;
    const name = path.slice(prefix.length);
    if (name.includes("/")) children.add(name.split("/")[0]);
    else {
      const blob = git(["hash-object", "-w", "--stdin", "--no-filters"], bytes);
      entries.push(`100644 blob ${blob}\t${name}`);
    }
  }
  for (const child of children) entries.push(`040000 tree ${makeTree(prefix + child + "/", store)}\t${child}`);
  return git(["mktree"], entries.join("\n") + "\n");
}

if (process.argv.includes("--publish")) {
  assert.match(git(["remote","get-url","--push","origin"]),/github\.com[:/]WangXP7\/TheBindingOfIsaac(?:\.git)?$/i);
  assert.equal(git(["branch","--show-current"]), "feature/tearfall-2.0");
  assert.equal(git(["status","--porcelain","-uno"]), "", "Commit tracked changes before publishing");
  const refs = git(["ls-remote","--heads","origin"]).split("\n").map(s=>s.split("\t"));
  const ref = branch => refs.find(([,b])=>b === "refs/heads/" + branch)?.[0];
  const prev = ref("gh-pages");
  assert.equal(source, ref("feature/tearfall-2.0"), "Push tested source before publishing");
  assert.equal(prev, git(["rev-parse","origin/gh-pages"]), "Remote Pages advanced; inspect it first");
  const archived = git(["rev-parse", v1 + ":nocturne"]);
  const root = git(["ls-tree",prev]).split("\n").filter(line=>!line.endsWith("\tnocturne"));
  if (!root.some(line=>line.endsWith("\tclassic"))) root.push(`040000 tree ${archived}\tclassic`);
  assert.ok(root.includes(`040000 tree ${archived}\tclassic`), "Do not replace a different archive");
  // A previously cached index can still request the previous hashed script.
  // Retain that one entry through the cache rollover without redirecting anyone.
  const nextTree = makeTree("",files);
  const priorHtml = git(["show",prev+":nocturne/index.html"]);
  const prior = priorHtml.match(/src="\.\/(tearfall-[a-f0-9]+\.js)"/)?.[1];
  const legacy = git(["ls-tree",prev+":nocturne"]).split("\n").find(line=>{
    const name=line.split("\t")[1];
    return /^tearfall-[a-f0-9]+\.js$/.test(name) && name!==entry && (prior===entry || name===prior);
  });
  const next = legacy ? git(["mktree"],git(["ls-tree",nextTree])+"\n"+legacy+"\n") : nextTree;
  root.push(`040000 tree ${next}\tnocturne`);
  const tree = git(["mktree"],root.join("\n")+"\n");
  if (git(["rev-parse",prev+"^{tree}"]) !== tree) {
    const commit = git(["commit-tree",tree,"-p",prev,"-m",`Deploy 泪渊 ${version} · ${source.slice(0,8)} · /nocturne/`,
      "-m",git(["log","-1","--format=%s",source])]);
    git(["push","origin",commit+":refs/heads/gh-pages"]);
    console.log({commit,source,version,live});
  }
} else if (process.argv.includes("--check")) {
  console.log({live,version,source,entry,files:[...files.keys()]});
}
