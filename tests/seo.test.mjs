import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { publicDir } from "./helpers.mjs";

const home = await readFile(join(publicDir, "index.html"), "utf8");
const robots = await readFile(join(publicDir, "robots.txt"), "utf8");
const sitemap = await readFile(join(publicDir, "sitemap.xml"), "utf8");

test("homepage title and description distinguish the local post-card studio", () => {
  assert.match(home, /<title>naser\.trade — Newport News Post Card Studio by Naser LLC<\/title>/);
  assert.match(home, /visual post-card studio by Naser LLC/);
  assert.match(home, /Newport News/);
  assert.match(home, /How to use it, and why an owner would/);
  assert.match(home, /Download PNG/);
  assert.match(home, /Not a brokerage or trading platform/);
  assert.doesNotMatch(home, /link-in-bio|your own page|NASER HQ|P&amp;L Flex Card/i);
  assert.doesNotMatch(home, /Hilton Village Bakery|Saturday cinnamon rolls|starter card is a sample/i);
});

test("canonical, Open Graph, and Twitter tags point at naser.trade", () => {
  assert.match(home, /<link rel="canonical" href="https:\/\/naser\.trade\/">/);
  assert.match(home, /property="og:title" content="naser\.trade — Newport News Post Card Studio by Naser LLC"/);
  assert.match(home, /property="og:url" content="https:\/\/naser\.trade\/"/);
  assert.match(home, /property="og:image" content="https:\/\/naser\.trade\/og\.png"/);
  assert.match(home, /name="twitter:card" content="summary_large_image"/);
  assert.match(home, /name="twitter:title" content="naser\.trade — Newport News Post Card Studio by Naser LLC"/);
  assert.doesNotMatch(home, /www\.naser\.trade/);
});

test("robots and sitemap advertise the canonical host", () => {
  assert.match(robots, /Sitemap: https:\/\/naser\.trade\/sitemap\.xml/);
  assert.match(sitemap, /https:\/\/naser\.trade\//);
  assert.match(sitemap, /https:\/\/naser\.trade\/terms/);
  assert.match(sitemap, /https:\/\/naser\.trade\/privacy/);
  assert.match(sitemap, /https:\/\/naser\.trade\/disclaimer/);
  assert.doesNotMatch(sitemap, /www\.naser\.trade/);
});
