// Verified PnL tests. Run: node --test tests/
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { DatabaseSync } from "node:sqlite";
import { generateKeyPairSync, sign } from "node:crypto";

// Load worker.mjs with stub pages, and expose its internal helpers for testing.
const source = (await readFile(new URL("../worker.mjs", import.meta.url), "utf8"))
  .replace('import pages from "./assets.mjs";', "const pages = {};")
  .concat("\nexport { base58Decode, verifyWalletSignature, pnlFromSnapshots, makeSession };\n");
const worker = await import(`data:text/javascript;base64,${Buffer.from(source).toString("base64")}`);
const { base58Decode, verifyWalletSignature, pnlFromSnapshots, makeSession } = worker;

const B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
const base58Encode = (bytes) => {
  let n = BigInt(`0x${Buffer.from(bytes).toString("hex")}`), out = "";
  while (n > 0n) { out = B58[Number(n % 58n)] + out; n /= 58n; }
  for (const b of bytes) { if (b !== 0) break; out = `1${out}`; }
  return out;
};
const keypair = () => {
  const { publicKey, privateKey } = generateKeyPairSync("ed25519");
  const raw = publicKey.export({ format: "der", type: "spki" }).subarray(-32);
  return { address: base58Encode(raw), privateKey };
};

// D1-shaped wrapper over node:sqlite, with the real migrations applied.
async function d1() {
  const db = new DatabaseSync(":memory:");
  for (const file of ["0001_memberships.sql", "0002_wallets.sql"]) db.exec(await readFile(new URL(`../migrations/${file}`, import.meta.url), "utf8"));
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a),
    first: async () => db.prepare(sql).get(...args) ?? null,
    all: async () => ({ results: db.prepare(sql).all(...args) }),
    run: async () => db.prepare(sql).run(...args)
  });
  return { raw: db, prepare: (sql) => stmt(sql), batch: async (list) => Promise.all(list.map((s) => s.run())) };
}

test("base58 decodes a real Solana address to 32 bytes", () => {
  assert.equal(base58Decode("So11111111111111111111111111111111111111112").length, 32);
  assert.equal(base58Decode("not-an-address"), null);
  assert.equal(base58Decode("111"), null);
});

test("wallet signature: right key passes, wrong key or message fails", async () => {
  const a = keypair(), b = keypair();
  const message = "Link this wallet to naser.trade";
  const sig = sign(null, Buffer.from(message), a.privateKey).toString("base64");
  assert.equal(await verifyWalletSignature(a.address, message, sig), true);
  assert.equal(await verifyWalletSignature(b.address, message, sig), false);
  assert.equal(await verifyWalletSignature(a.address, `${message}!`, sig), false);
  assert.equal(await verifyWalletSignature(a.address, message, "AAAA"), false);
});

test("PnL periods come from daily opening snapshots", () => {
  const now = Date.parse("2026-11-30T15:00:00Z");
  const snaps = [{ day: "2026-10-01", usd: 50 }, { day: "2026-11-01", usd: 80 }, { day: "2026-11-24", usd: 90 }, { day: "2026-11-30", usd: 99 }];
  const p = pnlFromSnapshots(now, { usd: 100, usd24hAgo: 110 }, snaps);
  assert.equal(p.today.usd, -10);
  assert.equal(p.d7.usd, 10);       // vs 2026-11-24
  assert.equal(p.d30.usd, 20);      // vs 2026-11-01 (first day inside 30 days)
  assert.equal(p.all.usd, 50);      // vs first ever
  assert.equal(p.trackedSince, "2026-10-01");
  const fresh = pnlFromSnapshots(now, { usd: 100, usd24hAgo: 100 }, [{ day: "2026-11-30", usd: 100 }]);
  assert.equal(fresh.d7, null);
  assert.equal(fresh.all, null);
});

test("premium member links a wallet; non-members and public lookups are gated", async () => {
  const DB = await d1();
  const env = { DB, SESSION_SECRET: "test-secret", SITE_ORIGIN: "https://naser.trade" };
  const member = "123456789012345678", stranger = "999999999999999999";
  DB.raw.prepare("INSERT INTO memberships VALUES (?, 'monthly', 'active', 'cus_1', 'sub_1', 0, 0, 1)").run(member);

  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    url = String(url);
    if (url.includes("dexscreener")) return Response.json([{ baseToken: { address: "So11111111111111111111111111111111111111112", symbol: "SOL" },
      priceUsd: "200", liquidity: { usd: 1e7 }, priceChange: { h24: 10 } }]);
    const { method } = JSON.parse(init.body);
    if (method === "getBalance") return Response.json({ result: { value: 2e9 } });
    return Response.json({ result: { value: [] } });
  };
  try {
    const cookie = async (uid) => `naser_session=${await makeSession(env, { id: uid, username: "naser" })}`;
    const call = async (path, uid, init = {}) => {
      const headers = { Origin: "https://naser.trade", ...(uid ? { Cookie: await cookie(uid) } : {}) };
      const res = await worker.default.fetch(new Request(`https://naser.trade${path}`, { ...init, headers }), env, {});
      return { status: res.status, body: await res.json() };
    };

    assert.equal((await call("/api/wallet/challenge", stranger)).status, 403);
    assert.equal((await call("/api/wallet/challenge")).status, 401);

    const { address, privateKey } = keypair();
    const { body: ch } = await call("/api/wallet/challenge", member);
    const signature = sign(null, Buffer.from(ch.message), privateKey).toString("base64");

    const bad = await call("/api/wallet/link", member, { method: "POST", body: JSON.stringify({ ...ch, address: keypair().address, signature }) });
    assert.equal(bad.status, 400);

    const ok = await call("/api/wallet/link", member, { method: "POST", body: JSON.stringify({ ...ch, address, signature }) });
    assert.equal(ok.status, 200);
    assert.equal(ok.body.wallet.usd, 400);                       // 2 SOL x $200
    assert.equal(Math.round(ok.body.wallet.pnl.today.usd * 100) / 100, 36.36); // up 10% in 24h

    const pub = await call(`/api/wallet/public?address=${address}`);
    assert.equal(pub.status, 200);
    assert.equal(pub.body.name, "naser");

    DB.raw.prepare("UPDATE memberships SET status = 'canceled'").run();
    assert.equal((await call(`/api/wallet/public?address=${address}`)).status, 404);
  } finally {
    globalThis.fetch = realFetch;
  }
});
