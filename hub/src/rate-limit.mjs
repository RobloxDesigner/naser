// Counts one hit in a single statement, so parallel requests can't read the same old count.
export async function hitRateLimit(db, bucket, windowMs, now = Date.now()) {
  // Buckets hold IP addresses, so expired ones are removed instead of kept.
  await db.prepare("DELETE FROM directory_rate_limits WHERE reset_at <= ?").bind(now).run();
  const row = await db.prepare(
    `INSERT INTO directory_rate_limits (bucket, count, reset_at) VALUES (?, 1, ?)
      ON CONFLICT(bucket) DO UPDATE SET count = count + 1
      RETURNING count, reset_at`
  ).bind(bucket, now + windowMs).first();
  return { count: Number(row.count), resetAt: Number(row.reset_at) };
}

export async function clearRateLimit(db, bucket) {
  await db.prepare("DELETE FROM directory_rate_limits WHERE bucket = ?").bind(bucket).run();
}
