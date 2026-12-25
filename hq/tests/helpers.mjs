import { readFileSync, readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

const dir = new URL("../migrations/", import.meta.url);

// A small stand-in for Cloudflare D1 on top of Node's built-in SQLite.
export function testDb() {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec(readFileSync(new URL("./directory-schema.sql", import.meta.url), "utf8"));
  for (const file of readdirSync(dir).sort()) sqlite.exec(readFileSync(new URL(file, dir), "utf8"));
  const prepare = (sql) => {
    const make = (args) => ({
      bind: (...next) => make(next),
      first: async () => sqlite.prepare(sql).get(...args) ?? null,
      all: async () => ({ results: sqlite.prepare(sql).all(...args) }),
      run: async () => ({ meta: { changes: Number(sqlite.prepare(sql).run(...args).changes) } })
    });
    return make([]);
  };
  return {
    sqlite,
    prepare,
    async batch(statements) {
      sqlite.exec("BEGIN");
      try {
        const out = [];
        for (const s of statements) out.push(await s.run());
        sqlite.exec("COMMIT");
        return out;
      } catch (err) {
        sqlite.exec("ROLLBACK");
        throw err;
      }
    }
  };
}

export function testEnv(extra = {}) {
  return {
    DB: testDb(),
    HQ_SESSION_SECRET: "test-only-secret-that-is-long",
    DISCORD_CLIENT_ID: "discord-id",
    DISCORD_CLIENT_SECRET: "discord-secret",
    GOOGLE_CLIENT_ID: "google-id",
    GOOGLE_CLIENT_SECRET: "google-secret",
    ...extra
  };
}

export const ORIGIN = "https://naser.trade";

export function get(path, cookie = "") {
  return new Request(ORIGIN + path, { headers: cookie ? { cookie } : {} });
}

export function post(path, fields = {}, cookie = "", headers = {}) {
  return new Request(ORIGIN + path, {
    method: "POST",
    headers: { origin: ORIGIN, "content-type": "application/x-www-form-urlencoded", ...(cookie ? { cookie } : {}), ...headers },
    body: new URLSearchParams(fields).toString()
  });
}

export function addListing(env, id, name = "Test Shop") {
  env.DB.sqlite.prepare("INSERT INTO directory_listings (id, business_name, category, neighborhood, website_url, status, created_at, updated_at) VALUES (?, ?, 'Food & Drink', 'Hilton Village', 'https://example.com/', 'approved', '2026-12-01', '2026-12-01')").run(id, name);
}
