import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL("..", import.meta.url)));
const dist = join(root, "dist");
const publicDir = join(dist, "public");
const serverDir = join(dist, "server");

await rm(dist, { recursive: true, force: true });
await mkdir(publicDir, { recursive: true });
await mkdir(serverDir, { recursive: true });
await mkdir(join(publicDir, "config"), { recursive: true });

await cp(join(root, "public"), publicDir, { recursive: true });
await cp(join(root, "config", "monetization.json"), join(publicDir, "config", "monetization.json"));

const worker = await readFile(join(root, "src", "worker.js"), "utf8");
await writeFile(join(serverDir, "index.js"), worker);

const stamp = Date.now().toString(36);
for (const page of ["index.html", "website.html"]) {
  const pagePath = join(publicDir, page);
  let html = await readFile(pagePath, "utf8");
  html = html.replaceAll("?v=dev", `?v=${stamp}`);
  await writeFile(pagePath, html);
}

console.log(JSON.stringify({ message: "build complete", dist: "dist/" }));
