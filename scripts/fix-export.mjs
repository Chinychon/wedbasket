import { readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = join(process.cwd(), "out");

function walk(dir) {
  const files = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) files.push(...walk(path));
    else if (name.endsWith(".html")) files.push(path);
  }
  return files;
}

for (const file of walk(root)) {
  if (!file.includes("/zh/") && !file.endsWith("/zh.html")) continue;
  const html = readFileSync(file, "utf8");
  writeFileSync(file, html.replace('<html lang="en"', '<html lang="zh-Hans"'));
}

rmSync(join(root, "en", "guides", "jilongpo-hunyan-jiage"), { recursive: true, force: true });
console.log("set zh-Hans lang and removed the English jilongpo URL");
