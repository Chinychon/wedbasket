import { copyFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

mkdirSync(join(process.cwd(), "dist"), { recursive: true });
copyFileSync(join(process.cwd(), "worker", "index.js"), join(process.cwd(), "dist", "worker.js"));
console.log("wrote dist/worker.js");
