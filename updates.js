// v4 Updates hub: lists recent staff announcements on the homepage (#updates) and the guide (#updates).
// Read-only, public data from /api/announcements. Text only (no HTML from the server is ever inserted).
(() => {
  const list = document.getElementById("updates-feed");
  const status = document.getElementById("updates-status");
  if (!list) return;
  if (!(location.protocol === "http:" || location.protocol === "https:")) {
    if (status) status.textContent = "Announcements load on naser.trade.";
    return;
  }
  // The fixed footer is on every announcement, so it is shown once under the list instead of on each one.
  const FOOTER = /\n*Visit https:\/\/naser\.trade\n© 2026 NASER® \| Independent Digital Development\s*$/;
  const when = (ms) => new Date(ms).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
  // http(s) URLs become clickable links. Text is never inserted as HTML. javascript:/data: and
  // URLs with a username/password (https://naser.trade@evil.example) stay plain text.
  const URL_RE = /\bhttps?:\/\/[^\s<>"']+/gi;
  const linkify = (textBody) => {
    const src = String(textBody), out = [];
    let last = 0, match;
    URL_RE.lastIndex = 0;
    while ((match = URL_RE.exec(src))) {
      const raw = match[0];
      const punct = raw.match(/[.,;:!?)\]]+$/);
      const url = punct ? raw.slice(0, raw.length - punct[0].length) : raw;
      if (match.index > last) out.push(document.createTextNode(src.slice(last, match.index)));
      let href = "";
      try {
        const u = new URL(url);
        if ((u.protocol === "http:" || u.protocol === "https:") && !u.username && !u.password) href = u.href;
      } catch { /* plain text */ }
      if (href) {
        const a = document.createElement("a");
        a.className = "text-link"; a.href = href; a.textContent = url;
        a.target = "_blank"; a.rel = "noopener noreferrer";
        out.push(a);
        if (punct) out.push(document.createTextNode(punct[0]));
      } else out.push(document.createTextNode(raw));
      last = match.index + raw.length;
    }
    if (last < src.length) out.push(document.createTextNode(src.slice(last)));
    return out;
  };
  fetch("/api/announcements").then((r) => (r.ok ? r.json() : null)).then((data) => {
    const items = Array.isArray(data?.announcements) ? data.announcements : [];
    if (!items.length) { if (status) status.textContent = "No announcements in the last 90 days."; return; }
    list.replaceChildren(...items.map((item, i) => {
      const li = document.createElement("li");
      li.className = "update" + (i === 0 ? " latest" : "");
      const time = document.createElement("time");
      time.dateTime = new Date(item.createdAt).toISOString();
      time.textContent = (i === 0 ? "Latest · " : "") + when(item.createdAt);
      const body = document.createElement("p");
      body.append(...linkify(String(item.body || "").replace(FOOTER, "")));
      li.append(time, body);
      return li;
    }));
    list.hidden = false;
    if (status) status.textContent = `${items.length} announcement${items.length === 1 ? "" : "s"} from NASER HQ staff.`;
  }).catch(() => { if (status) status.textContent = "Couldn't load announcements. Try again in a minute."; });
})();
