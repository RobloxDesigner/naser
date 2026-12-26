import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { suggestionsFor } from "../hub/src/staff-suggestions.mjs";

const interval = 30 * 60 * 1000;
const start = Date.parse("2026-12-24T09:00:00Z");
const projects = ["web", "directory", "siege", "roleplay", "hq", "studio"];

test("staff suggestions: one actionable draft per project, stable until the next half hour", () => {
  const first = suggestionsFor([], start);
  assert.deepEqual(first.map(s => s.project), projects);
  assert.deepEqual(suggestionsFor([], start + interval - 1), first);
  const next = suggestionsFor([], start + interval);
  next.forEach((idea, i) => assert.notEqual(idea.title, first[i].title));
  const seen = new Set();
  for (let i = 0; i < 10; i++) {
    const ideas = suggestionsFor([], start + i * interval);
    assert.deepEqual(ideas.map(s => s.project), projects);
    for (const { title, notes } of ideas) {
      assert.ok(title.trim().length && title.length <= 120);
      assert.ok(notes.trim().length && notes.length <= 2000);
      assert.ok(!seen.has(title), title);
      seen.add(title);
    }
  }
});

test("staff suggestions: none of the 15 original tasks are suggested again", () => {
  const sqlite = new DatabaseSync(":memory:");
  try {
    for (const file of ["migrations/0002_staff_tasks.sql", "staff-migrations/0001_verify_release.sql"]) {
      sqlite.exec(readFileSync(new URL("../hub/" + file, import.meta.url), "utf8"));
    }
    const tasks = sqlite.prepare("SELECT title, project, status FROM staff_tasks").all();
    assert.equal(tasks.length, 15);
    for (let i = 0; i < 10; i++) {
      const now = start + i * interval;
      assert.deepEqual(suggestionsFor(tasks, now), suggestionsFor([], now));
    }
  } finally {
    sqlite.close();
  }
});

test("staff suggestions: skip tracked titles in all statuses and rotate the remaining options", () => {
  const first = suggestionsFor([], start);
  const tasks = first.map(({ project, title }, i) => Object.freeze({
    project, title: " " + title.toUpperCase().replaceAll(" ", "   ") + " ", status: ["todo", "in_progress", "done"][i % 3]
  }));
  Object.freeze(tasks);
  const next = suggestionsFor(tasks, start);
  assert.equal(next.length, projects.length);
  next.forEach((idea, i) => assert.notEqual(idea.title, first[i].title));
  suggestionsFor(tasks, start + interval).forEach((idea, i) => assert.notEqual(idea.title, next[i].title));
  const covered = Array.from({ length: 10 }, (_, i) => suggestionsFor([], start + i * interval)[0]);
  assert.deepEqual(suggestionsFor(covered, start), first.slice(1));
});
