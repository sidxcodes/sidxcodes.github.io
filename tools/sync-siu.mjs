// Copies Siu's engine and knowledge from the Siu project into this site, so Siu answers right in the page with no server.
// Run it after changing Siu:  node tools/sync-siu.mjs [path to the Siu folder]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const SIU = path.resolve(process.argv[2] || path.join(here, "..", "..", "Siu"));
const OUT = path.join(here, "..", "js", "siu");
fs.mkdirSync(OUT, { recursive: true });
const files = ["data.js", "fit.js", "index.js", "render.js", "search.js", "skills.js", "text.js", "twin.js"];
for (const f of files) {
  const src = fs.readFileSync(path.join(SIU, "engine", f), "utf8").replace(/\r\n/g, "\n");
  fs.writeFileSync(path.join(OUT, f), f === "data.js" ? src : `// Copied from the Siu project (github.com/sidxcodes/Siu) by tools/sync-siu.mjs. Edit it there.\n${src}`);
}
const kb = Math.round(files.reduce((s, f) => s + fs.statSync(path.join(OUT, f)).size, 0) / 1024);
console.log(`Copied Siu's engine into js/siu (${files.length} files, ${kb} KB).`);
