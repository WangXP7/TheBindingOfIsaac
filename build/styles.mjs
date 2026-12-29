import { readFileSync } from "node:fs";
import { join } from "node:path";

// Keep the offline build and Pages in the same cascade order as the app shell.
const shell = readFileSync("app/layout.tsx","utf8");
export const css = Array.from(shell.matchAll(/^import "\.\/([\w./-]+\.css)";/gm),
  ([,path]) => readFileSync(join("app",path),"utf8")).join("\n");
if(!css.includes(".game-root")) throw new Error("No game styles found");
