import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { checkBuildFiles } from "./secret-guard.mjs";

// Compilation is safe on review branches. Wrangler checks the target separately.
checkBuildFiles("root");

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
await writeFile(join(serverDir, "captcha.js"), await readFile(join(root, "src", "captcha.js"), "utf8"));
await writeFile(join(serverDir, "directory.js"), await readFile(join(root, "src", "directory.js"), "utf8"));
await writeFile(join(serverDir, "directory-store.js"), await readFile(join(root, "src", "directory-store.js"), "utf8"));

const stamp = Date.now().toString(36);
for (const page of ["index.html", "website.html", "directory.html", "directory-list.html", "directory-promote.html", "directory-featured.html"]) {
  const pagePath = join(publicDir, page);
  let html = await readFile(pagePath, "utf8");
  html = html.replaceAll("?v=dev", `?v=${stamp}`);
  await writeFile(pagePath, html);
}

console.log(JSON.stringify({ message: "build complete", dist: "dist/" }));
