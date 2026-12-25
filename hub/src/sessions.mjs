// Sessions are signed cookies. Signing out records a hash of the cookie, so a copied cookie stops working too.
async function tokenHash(token) {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(token))));
  return [...digest].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

// If the list can't be read, the session is treated as ended.
export async function isSessionRevoked(env, token) {
  if (!env || !env.DB) return true;
  try {
    const row = await env.DB.prepare("SELECT 1 AS revoked FROM revoked_sessions WHERE token_hash = ?").bind(await tokenHash(token)).first();
    return Boolean(row);
  } catch {
    return true;
  }
}

export async function revokeSession(env, token, ttlMs, now = Date.now()) {
  if (!env || !env.DB) return false;
  try {
    await env.DB.prepare("DELETE FROM revoked_sessions WHERE expires_at <= ?").bind(now).run();
    await env.DB.prepare("INSERT OR IGNORE INTO revoked_sessions (token_hash, expires_at) VALUES (?, ?)").bind(await tokenHash(token), now + ttlMs).run();
    return true;
  } catch {
    return false;
  }
}
