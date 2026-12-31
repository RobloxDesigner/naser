import test from "node:test";
import assert from "node:assert/strict";
import { readdir, readFile, stat } from "node:fs/promises";
import { join } from "node:path";
import { root } from "./helpers.mjs";

const SKIP = new Set([".git", "dist", "node_modules", ".wrangler", "preview.html"]);
const TEXT = /\.(html|js|mjs|css|json|txt|xml|toml|md|svg)$/i;

async function walk(dir, files = []) {
  for (const entry of await readdir(dir)) {
    if (SKIP.has(entry)) continue;
    const path = join(dir, entry);
    const info = await stat(path);
    if (info.isDirectory()) await walk(path, files);
    else files.push(path);
  }
  return files;
}

test("codebase has no personal contact details or Rose branding", async () => {
  const files = await walk(root);
  const hits = [];
  for (const file of files) {
    if (!TEXT.test(file) && !file.endsWith("LICENSE")) continue;
    if (file.endsWith(join("tests", "privacy.test.mjs"))) continue;
    // Unmodified three.js. Its minified numbers look like phone numbers.
    if (file.endsWith("three-r128.min.js")) continue;
    // Public Roblox profile links carry a 10-digit user number that looks like a phone number.
    const text = (await readFile(file, "utf8")).replace(/https:\/\/www\.roblox\.com\/users\/\d+\/profile/g, "");
    if (/\bRose\b/.test(text)) hits.push(`${file}: Rose`);
    if (/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(text)) hits.push(`${file}: email`);
    if (/\b(?:\+?1[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?)\d{3}[-.\s]?\d{4}\b/.test(text)) hits.push(`${file}: phone`);
  }
  assert.deepEqual(hits, []);
});

test("public pages brand Naser LLC only", async () => {
  const pages = ["index.html", "website.html", "directory.html", "directory-list.html", "directory-promote.html", "directory-featured.html", "terms.html", "privacy.html", "disclaimer.html"];
  for (const page of pages) {
    const html = await readFile(join(root, "public", page), "utf8");
    assert.match(html, /Naser LLC/);
    assert.doesNotMatch(html, /mailto:/i);
  }
});
