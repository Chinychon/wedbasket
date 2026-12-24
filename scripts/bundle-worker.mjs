import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildSync } from "esbuild";

mkdirSync(join(process.cwd(), "dist"), { recursive: true });
const result = buildSync({
  entryPoints: [join(process.cwd(), "worker", "index.js")],
  bundle: true,
  format: "esm",
  platform: "neutral",
  loader: { ".json": "json" },
  write: false,
});
writeFileSync(join(process.cwd(), "dist", "worker.js"), result.outputFiles[0].text);
console.log("wrote dist/worker.js");
