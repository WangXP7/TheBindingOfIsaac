import { build } from "esbuild";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

// Use the real in-game artists and React components, so there are no hand-synced copies.
const bundle = await build({
  stdin: {
    resolveDir: process.cwd(), loader: "tsx",
    contents: `
      import { renderToStaticMarkup } from "react-dom/server";
      import { Icon, glyphNames, Heart, Rule, Primary, Corners } from "./app/game/Icons";
      import { illustrations } from "./app/game/art/atlas";
      import { epilogue } from "./app/game/art/epilogue";
      import { svg } from "./app/game/art/vector";
      export const world = Object.entries(illustrations()).map(([key, art]) => [key, svg(art)]);
      world.push(["ending-dawn", svg(epilogue(true))], ["ending-dusk", svg(epilogue(false))]);
      export const ui = [
        ...glyphNames.map(name => ["icon-" + name, <Icon name={name}/>]),
        ...[0,1,2].map(amount => ["heart-" + amount, <Heart amount={amount}/>]),
        ["divider", <Rule/>], ["button", <Primary/>], ["corner", <Corners/>],
      ].map(([key, element]) => [key, renderToStaticMarkup(element)]);
    `,
  },
  bundle: true, write: false, jsx: "automatic", format: "esm", platform: "node",
  banner: { js: `import {createRequire} from "node:module"; const require = createRequire(${JSON.stringify(import.meta.url)});` },
  define: { "process.env.NODE_ENV": '"production"' },
});
const code = Buffer.from(bundle.outputFiles[0].contents).toString("base64");
const { world, ui } = await import("data:text/javascript;base64," + code);
const files = new Map(world);
for (const [name, html] of ui) {
  const svg = html.match(/<svg\b.*?<\/svg>/s)?.[0];
  if (!svg) throw new Error("Missing icon " + name);
  files.set("ui-" + name, svg.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ')
    .replaceAll("currentColor", "#e7c282"));
}
for (const name of (await readdir("public/art")).filter(n => n.endsWith(".svg"))) {
  files.set("title-" + name.slice(0, -4), await readFile(join("public/art", name), "utf8"));
}
const dir = "outputs/nocturne/SVG";
await mkdir(dir, { recursive: true });
for (const [name, source] of files) {
  if (!/^[a-z\d_-]+$/i.test(name) || !source.includes("viewBox=") || /NaN|undefined/.test(source)) {
    throw new Error("Invalid illustration: " + name);
  }
  await writeFile(join(dir, name + ".svg"), source.trim() + "\n");
}
console.log(`Exported ${files.size} SVGs to ${dir}`);
