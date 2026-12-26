// The cron handler retains only request metadata.
// Labels and projects come from this allowlist, never from an intake form.
const sources = {
  quote: ["web", "website quote"],
  inquiry: ["web", "creator inquiry"],
  directory_listings: ["directory", "directory listing"],
  directory_promos: ["directory", "promo request"],
  directory_featured_requests: ["directory", "featured listing request"],
  hq_claims: ["hq", "listing claim"],
  hq_verifications: ["hq", "business verification"]
};

function draft(source, id, createdAt) {
  const [project, label] = sources[source];
  const reference = id.slice(0, 8);
  return {
    key: source + ":" + id, project,
    title: "Review " + label + " · " + reference,
    notes: "Received " + new Date(createdAt).toISOString() + ". Find request " + id +
      " in the owner queue. Review the details there and record the decision in that queue."
  };
}

// A D1 batch is a transaction. A retry or overlapping trigger can only create
// one task per source ID, even if the owner has since deleted the task.
async function record(db, candidates) {
  for (let start = 0; start < candidates.length; start += 50) {
    const rows = JSON.stringify(candidates.slice(start, start + 50));
    await db.batch([
      db.prepare(`INSERT INTO staff_tasks (project, title, notes, priority)
        SELECT json_extract(value, '$.project'), json_extract(value, '$.title'),
               json_extract(value, '$.notes'), 'high'
        FROM json_each(?) WHERE json_extract(value, '$.title') IS NOT NULL
          AND NOT EXISTS (SELECT 1 FROM staff_request_receipts
                          WHERE request_key = json_extract(value, '$.key'))`).bind(rows),
      db.prepare(`INSERT OR IGNORE INTO staff_request_receipts (request_key)
        SELECT json_extract(value, '$.key') FROM json_each(?)`).bind(rows)
    ]);
  }
}

async function readQuotes({ DB, QUOTE_REQUESTS }, since) {
  // Scan the prefix, not just the non-atomic quote index. This catches late
  // KV visibility without repeatedly downloading already seen quote bodies.
  let cursor;
  do {
    const page = await QUOTE_REQUESTS.list({ prefix: "quote:", cursor });
    const keys = page.keys.map(({ name }) => name);
    for (let i = 0; i < keys.length; i += 100) {
      const { results } = await DB.prepare(`SELECT value AS name FROM json_each(?)
        WHERE NOT EXISTS (SELECT 1 FROM staff_request_receipts WHERE request_key = value)`)
        .bind(JSON.stringify(keys.slice(i, i + 100))).all();
      if (!results.length) continue;
      const records = await QUOTE_REQUESTS.get(results.map(row => row.name), "text");
      const rows = [];
      for (const [key, value] of records) {
        // One malformed legacy entry must not hide the other submissions.
        let quote;
        try { quote = JSON.parse(value); } catch { continue; }
        if (!quote || key !== "quote:" + quote.id || !validId(quote.id)) continue;
        const submitted = Date.parse(quote.createdAt);
        if (!Number.isFinite(submitted)) continue;
        // Ignore previously handled requests. Remember old IDs without creating tasks.
        if (submitted <= since || quote.status === "contacted" || quote.status === "done") rows.push({ key });
        else if (quote.status === "new") rows.push(draft("quote", quote.id, submitted));
      }
      await record(DB, rows);
    }
    if (page.list_complete !== false) break;
    if (!page.cursor || cursor === page.cursor) throw new Error("Quote listing stalled");
    cursor = page.cursor;
  } while (cursor);
}

function validId(id) {
  return typeof id === "string" && /^[a-zA-Z0-9_-]{1,100}$/.test(id);
}

// A signed-in owner can import references from their creator inbox. The browser
// sends only IDs and times. The Worker does not store creator credentials.
export async function importInquiries(db, references) {
  if (!Array.isArray(references) || !references.length || references.length > 50) return false;
  const { since } = await db.prepare("SELECT since FROM staff_sync_state WHERE id = 1").first();
  const rows = new Map();
  for (const ref of references) {
    if (!ref || Object.keys(ref).length !== 2 || !validId(ref.id) ||
        typeof ref.createdAt !== "string" || !Number.isFinite(Date.parse(ref.createdAt))) return false;
    const time = Date.parse(ref.createdAt);
    if (time > Date.parse(since)) rows.set(ref.id, draft("inquiry", ref.id, time));
  }
  await record(db, [...rows.values()]);
  return true;
}

async function readDirectory({ DIRECTORY, DB }, since) {
  const { results: tables } = await DIRECTORY.prepare(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name IN ('hq_claims','hq_verifications')"
  ).all();
  // HQ features are optional. Only query the tables installed on this site.
  const selects = Object.keys(sources).filter(source => !["quote", "inquiry"].includes(source) &&
    (!source.startsWith("hq_") || tables.some(t => t.name === source))).map(source => {
    const samples = ["directory_listings", "directory_promos"].includes(source) ? "AND sample = 0" : "";
    return `SELECT '${source}' AS source, id, created_at FROM ${source}
            WHERE status = 'pending' ${samples} AND julianday(created_at) > julianday(?)`;
  });
  const { results } = await DIRECTORY.prepare(selects.join(" UNION ALL "))
    .bind(...selects.map(() => since)).all();
  await record(DB, results.filter(r => validId(r.id)).map(r => draft(r.source, r.id, r.created_at)));
}

export async function refreshStaffInbox(env, scheduledTime) {
  const { since } = await env.DB.prepare("SELECT since FROM staff_sync_state WHERE id = 1").first();
  const results = await Promise.allSettled([
    readQuotes(env, Date.parse(since)), readDirectory(env, since)
  ]);
  const failed = results.some(r => r.status === "rejected");
  const column = failed ? "last_failed_at" : "last_checked_at";
  const timestamp = new Date(scheduledTime).toISOString();
  await env.DB.prepare(`UPDATE staff_sync_state SET ${column} = ?
    WHERE id = 1 AND (${column} IS NULL OR ${column} <= ?)`)
    .bind(timestamp, timestamp).run();
  if (failed) {
    const queues = ["quotes", "directory"].filter((_, i) => results[i].status === "rejected");
    throw new Error("Staff request check failed for " + queues.join(" and "));
  }
}
