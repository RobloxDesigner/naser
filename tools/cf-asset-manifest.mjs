#!/usr/bin/env node
// Build an assets manifest + base64 upload batches for Cloudflare Workers Assets API.
import { createHash } from "node:crypto";
import { readdir, readFile, writeFile, mkdir, stat } from "node:fs/promises";
import { join, relative } from "node:path";

const root = new URL("..", import.meta.url);
const publicDir = new URL("../dist/public/", import.meta.url);
const outDir = new URL("../dist/cf-upload/", import.meta.url);

const hashOf = (buf) => createHash("sha256").update(buf).digest("hex").slice(0, 32);

async function walk(dir, base = dir, files = []) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) await walk(full, base, files);
    else files.push(full);
  }
  return files;
}

await mkdir(outDir, { recursive: true });
const files = await walk(new URL(publicDir).pathname);
const manifest = {};
const items = [];
for (const full of files) {
  const buf = await readFile(full);
  const rel = "/" + relative(new URL(publicDir).pathname, full).split("\\").join("/");
  const hash = hashOf(buf);
  manifest[rel] = { hash, size: buf.length };
  items.push({ path: rel, hash, size: buf.length, base64: buf.toString("base64"), contentType: guessType(rel) });
}
await writeFile(new URL("manifest.json", outDir), JSON.stringify(manifest, null, 2));
await writeFile(new URL("files.json", outDir), JSON.stringify(items));
const worker = await readFile(new URL("../dist/server/index.js", import.meta.url));
await writeFile(new URL("worker.b64.txt", outDir), worker.toString("base64"));
console.log(JSON.stringify({ files: items.length, bytes: items.reduce((n, f) => n + f.size, 0), workerBytes: worker.length }, null, 2));

function guessType(path) {
  if (path.endsWith(".js")) return "application/javascript";
  if (path.endsWith(".css")) return "text/css";
  if (path.endsWith(".svg")) return "image/svg+xml";
  if (path.endsWith(".png")) return "image/png";
  if (path.endsWith(".jpg") || path.endsWith(".jpeg")) return "image/jpeg";
  if (path.endsWith(".pdf")) return "application/pdf";
  if (path.endsWith(".webmanifest")) return "application/manifest+json";
  if (path.endsWith(".txt") || path.endsWith("robots.txt")) return "text/plain";
  if (path.endsWith(".xml")) return "application/xml";
  return "application/octet-stream";
}
