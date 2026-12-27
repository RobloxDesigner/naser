import { iconPNG } from "./hub-brand.mjs";
import { html, css, client } from "./team-ui.mjs";
const base = "/admin/staff/team";
const headers = {
  "cache-control": "private, no-store",
  "x-robots-tag": "noindex",
  "x-content-type-options": "nosniff",
  "content-security-policy":
    "default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'; object-src 'none'",
  "referrer-policy": "no-referrer",
};
const json = (v, status = 200, extra = {}) =>
  Response.json(v, { status, headers: { ...headers, ...extra } });
const fail = (error, status = 400) => json({ error }, status);
const limits = { owner: [30, 6], staff: [15, 3], member: [8, 1] };
const secret = () => crypto.randomUUID().replaceAll("-", "");
async function hash(value) {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value),
  );
  return Array.from(new Uint8Array(digest), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}
const visible = "(recipient IS NULL OR recipient=? OR author=?)";
export async function team(req, db, owner) {
  const url = new URL(req.url),
    path = url.pathname.slice(base.length);
  if (path === "/icon.png" && (req.method === "GET" || req.method === "HEAD")) {
    const png = Uint8Array.from(atob(iconPNG), c => c.charCodeAt(0));
    return new Response(req.method === "HEAD" ? null : png, {
      headers: { ...headers, "content-type": "image/png" },
    });
  }
  const file = {
    "": [html, "text/html"],
    "/app.js": [client, "text/javascript"],
    "/app.css": [css, "text/css"],
  };
  if (Object.hasOwn(file, path) && req.method === "GET") {
    const [data, type] = file[path];
    return new Response(data, {
      headers: { ...headers, "content-type": type + "; charset=utf-8" },
    });
  }
  if (path !== "/api") return fail("Not found", 404);
  const post = req.method === "POST";
  if (!post && req.method !== "GET") return fail("Method not allowed", 405);
  if (
    post &&
    (req.headers.get("origin") !== url.origin ||
      req.headers.get("content-type") !== "application/json")
  )
    return fail("Use the Hub to make changes.", 403);
  const stmt = (sql, ...args) =>
    args.length ? db.prepare(sql).bind(...args) : db.prepare(sql);
  const now = Date.now();
  const token = (req.headers.get("cookie") || "").match(
    /(?:^|;\s*)team_session=([a-f0-9]{32})(?:;|$)/,
  )?.[1];
  const cookie = (v, age) => ({
    "Set-Cookie":
      "team_session=" +
      v +
      "; HttpOnly; Secure; SameSite=Strict; Path=" +
      base +
      "; Max-Age=" +
      age,
  });
  let b = {};
  if (post) {
    if (!req.body || Number(req.headers.get("content-length")) > 8192)
      return fail("Invalid request.");
    try {
      const reader = req.body.getReader();
      let bytes = 0,
        s = "";
      const decoder = new TextDecoder();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if ((bytes += value.length) > 8192) {
          await reader.cancel();
          return fail("Too large.", 413);
        }
        s += decoder.decode(value, { stream: true });
      }
      b = JSON.parse(s + decoder.decode());
      if (!b || typeof b !== "object") throw Error();
    } catch {
      return fail("Invalid request.");
    }
  }
  try {
    if (b.action === "join" && !owner) {
      if (!/^[a-f0-9]{32}$/.test(b.code) || typeof b.code !== "string")
        return fail("Invalid invitation.");
      const key = secret();
      const who = await stmt(
        "UPDATE team_people SET invite=NULL,session=?,expires=? WHERE invite=? AND expires>? AND active=1 AND role!='owner' RETURNING handle",
        await hash(key),
        now + 7 * 86400000,
        await hash(b.code),
        now,
      ).first();
      return who
        ? json({ ok: true }, 200, cookie(key, 604800))
        : fail("Invitation expired or already used.", 403);
    }
    const me = owner
      ? await stmt("SELECT * FROM team_people WHERE handle='naser'").first()
      : token &&
        (await stmt(
          "SELECT * FROM team_people WHERE session=? AND expires>? AND active=1 AND role!='owner'",
          await hash(token),
          now,
        ).first());
    if (!me) return fail("Sign in to join the Hub.", 401);
    const h = me.handle,
      [rate, pings] = limits[me.role];
    if (!post) {
      const days = [7, 30, 90].includes(+url.searchParams.get("days"))
        ? +url.searchParams.get("days")
        : 30;
      const people = (
        await stmt(
          "SELECT handle,role,name,bio,invite IS NOT NULL AS pending FROM team_people WHERE active=1 AND (invite IS NULL OR ?) ORDER BY role='owner' DESC,name",
          Number(owner),
        ).all()
      ).results;
      const feed = async (extra = "", ...args) =>
        (
          await stmt(
            "SELECT id,author,recipient,ping,body,sent FROM team_messages WHERE removed=0 AND " +
              visible +
              extra +
              " ORDER BY id DESC LIMIT 100",
            h,
            h,
            ...args,
          ).all()
        ).results;
      const peer = url.searchParams.get("peer");
      const messages = peer
        ? await feed(
            " AND ((author=? AND recipient=?) OR (author=? AND recipient=?))",
            h,
            peer,
            peer,
            h,
          )
        : await feed(" AND recipient IS NULL");
      const alerts = await feed(" AND (ping=? OR recipient=?)", h, h);
      const stats = (
        await stmt(
          "SELECT CAST(sent/86400000 AS INTEGER) AS day,count(*) AS total,sum(author=?) AS mine,sum(ping=?) AS mentions FROM team_messages WHERE removed=0 AND " +
            visible +
            " AND sent>=? GROUP BY day",
          h,
          h,
          h,
          h,
          (Math.floor(now / 86400000) - days + 1) * 86400000,
        ).all()
      ).results;
      return json({
        h,
        seen: me.seen,
        people,
        messages,
        alerts,
        stats,
        rate,
        pings,
        days,
        now,
      });
    }
    if (b.action === "logout" && !owner) {
      await stmt("UPDATE team_people SET session=NULL WHERE handle=?", h).run();
      return json({ ok: true }, 200, cookie("", 0));
    }
    if (b.action === "invite" || b.action === "remove") {
      if (!owner) return fail("Owner only.", 403);
      if (
        typeof b.handle !== "string" ||
        !/^[a-z][a-z0-9_]{2,19}$/.test(b.handle) ||
        ["naser", "everyone", "here", "owner", "staff", "all"].includes(
          b.handle,
        )
      )
        return fail(
          "Choose another handle. Use 3–20 letters, numbers or underscores.",
        );
      if (b.action === "remove")
        await stmt(
          "UPDATE team_people SET active=0,session=NULL,invite=NULL WHERE handle=? AND role!='owner'",
          b.handle,
        ).run();
      else {
        const code = secret();
        const saved = await stmt(
          "INSERT INTO team_people(handle,name,role,invite,expires) VALUES(?,?,?,?,?) ON CONFLICT(handle) DO UPDATE SET session=NULL,invite=excluded.invite,expires=excluded.expires,role=excluded.role WHERE team_people.active=1 AND (team_people.invite IS NOT NULL OR team_people.session IS NULL OR team_people.expires<=?) RETURNING handle",
          b.handle,
          b.handle,
          b.role === "staff" ? "staff" : "member",
          await hash(code),
          now + 86400000,
          now,
        ).first();
        return saved ? json({ code }) : fail("This handle is already in use.");
      }
    } else if (b.action === "profile") {
      if (
        typeof b.name !== "string" ||
        !b.name.trim() ||
        b.name.length > 40 ||
        typeof b.bio !== "string" ||
        b.bio.length > 240
      )
        return fail("Check your name and bio.");
      await stmt(
        "UPDATE team_people SET name=?,bio=? WHERE handle=?",
        b.name.trim(),
        b.bio.trim(),
        h,
      ).run();
    } else if (b.action === "read" && Number.isSafeInteger(b.id)) {
      await stmt(
        "UPDATE team_people SET seen=max(seen,?) WHERE handle=? AND EXISTS(SELECT 1 FROM team_messages WHERE id=? AND (recipient=? OR ping=?))",
        b.id,
        h,
        b.id,
        h,
        h,
      ).run();
    } else if (b.action === "delete" && Number.isSafeInteger(b.id)) {
      await stmt(
        "UPDATE team_messages SET removed=1,body='' WHERE id=? AND (author=? OR (recipient IS NULL AND ?))",
        b.id,
        h,
        Number(me.role !== "member"),
      ).run();
    } else if (b.action === "send") {
      if (typeof b.text !== "string" || !b.text.trim() || b.text.length > 1500)
        return fail("Enter up to 1,500 characters.");
      const tags = [
        ...new Set(
          Array.from(b.text.matchAll(/(?:^|[^\w])@([a-z0-9_]+)/gi), (m) =>
            m[1].toLowerCase(),
          ),
        ),
      ];
      const peer = b.peer || null,
        ping = tags[0] || null;
      if (
        tags.length > 1 ||
        ping === h ||
        peer === h ||
        (peer && ping && peer !== ping)
      )
        return fail("Mention one person in this conversation.");
      for (const to of new Set([peer, ping]))
        if (
          to &&
          (typeof to !== "string" ||
            !(await stmt(
              "SELECT handle FROM team_people WHERE handle=? AND active=1 AND invite IS NULL",
              to,
            ).first()))
        )
          return fail("Choose an active teammate. Group pings are disabled.");
      // Limit and insert within a single write, including messages later deleted.
      const saved = await stmt(
        `INSERT INTO team_messages(author,recipient,ping,body,sent)
    SELECT ?,?,?,?,? WHERE (SELECT count(*) FROM team_messages WHERE author=? AND sent>?) < ?
    AND (? IS NULL OR (SELECT count(*) FROM team_messages WHERE author=? AND ping IS NOT NULL AND sent>?) < ?) RETURNING id`,
        h,
        peer,
        ping,
        b.text.trim(),
        now,
        h,
        now - 60000,
        rate,
        ping,
        h,
        now - 60000,
        pings,
      ).first();
      if (!saved)
        return json(
          { error: "Message or mention limit reached. Try again in a minute." },
          429,
          { "Retry-After": "60" },
        );
    } else return fail("Unknown action.");
    return json({ ok: true });
  } catch {
    return fail("Team storage unavailable.", 503);
  }
}
