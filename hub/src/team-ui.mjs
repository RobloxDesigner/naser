import { hubName, hubMetadata, hubIcons } from "./hub-brand.mjs";

export const html = `<!doctype html>
<html lang="en"><head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
    <title>${hubName}</title>${hubMetadata}${hubIcons}
    <link rel="stylesheet" href="/admin/staff/team/app.css">
    <script defer src="/admin/staff/team/app.js"></script>
</head><body>
  <div id="shell">
    <main class="opening">
      <img src="/admin/staff/team/icon.png" width="58" height="58" alt="">
      <h1>${hubName}</h1>
      <p role="status">Opening your workspace…</p>
      <noscript>Enable JavaScript to open ${hubName}.</noscript>
      <a class="accent" href="">Reload</a>
    </main>
  </div>
  <div id="notice" role="status" hidden></div>
</body></html>`;
export const css=`
*{box-sizing:border-box}html{background:#090c10;color:#f6f8fb;color-scheme:dark;font:16px/1.45 -apple-system,BlinkMacSystemFont,Inter,Arial,sans-serif}body,h1,h2,p{margin:0}button,a,select,input,textarea{font:inherit;color:inherit}a,button{cursor:pointer;text-decoration:none;border:0;background:none;padding:0;text-align:left}button:hover,a:hover{color:#73bdff}button:disabled{opacity:.6}svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
.opening{min-height:75dvh;display:grid;place-items:center;align-content:center;gap:12px;text-align:center}
.opening img{border-radius:15px}.opening p{color:#b7c0cb}.opening a{padding:12px}
#shell{max-width:970px;margin:auto;padding:0 28px 130px}header,.row,.tabs,.tools a,.tools button,nav,.avatar,.round,.line{display:flex;align-items:center;gap:12px}header,.row,.tabs,nav{justify-content:space-between}header{height:88px}header strong{font-size:19px;letter-spacing:-.4px}.avatar,.round{width:43px;height:43px;justify-content:center;border-radius:50%;background:#242930;flex:none}.avatar{font-size:23px;font-weight:900;font-style:italic;background:linear-gradient(135deg,#77d4ff,#236bf0 55%,#5240bf);color:white}.round{position:relative}.dot{position:absolute;right:2px;top:2px;width:11px;height:11px;border-radius:50%;background:#42aaff;border:2px solid #090c10}
.tabs{border-bottom:1px solid #292d33;gap:0;margin-bottom:28px}.tabs a{color:#9da5b0;padding:14px 0;font-weight:600;text-align:center;flex:1;border-bottom:3px solid transparent}.tabs .on{border-color:white;color:white}
h2,.row h1{font-size:21px;letter-spacing:-.5px}h1{font-size:30px;letter-spacing:-1px}.row{margin:24px 0 16px}small,.dim,time,select{color:#a9b1bd}small,time{font-size:13px}select{background:#14181e;border:0;border-radius:10px;padding:9px;max-width:52%}
.summary,.tools{display:grid;grid-template-columns:1.12fr 1fr;gap:12px}.card,.tools>*{background:#242930;border-radius:18px;padding:22px;min-width:0}.card span{color:#b7c0cb;font-weight:550}.card b{display:block;font-size:32px;letter-spacing:-1px;margin-top:4px}.hero{grid-row:span 2;display:flex;flex-direction:column;position:relative;overflow:hidden;background:linear-gradient(145deg,#273443,#172536)}.hero b{font-size:46px}.hero small{color:#67e3ae}.bars{height:103px;display:flex;align-items:flex-end;gap:3px;margin-top:auto;padding-top:18px}.bars i{background:#389aff;flex:1;border-radius:4px;min-width:0}.tools{grid-template-columns:repeat(3,1fr)}.tools a,.tools button{flex-direction:column;align-items:start;justify-content:space-between;min-height:114px;font-weight:600;background:#1b2027}.tools svg{color:#8ac7ff}
nav{position:fixed;bottom:calc(16px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:min(540px,94%);background:#16191ef5;border:1px solid #343941;box-shadow:0 10px 44px #0009;border-radius:38px;padding:7px;gap:2px}nav a{flex:1;text-align:center;color:#aab2bf;font-size:11px;font-weight:600;padding:8px 0;border-radius:26px}nav svg{display:block;margin:0 auto 3px}nav .on{background:#303640;color:white}
.line{padding:17px 0;border-bottom:1px solid #262b32;align-items:flex-start;overflow-wrap:anywhere;width:100%}.grow{flex:1;min-width:0}.line p,.bio{white-space:pre-wrap;overflow-wrap:anywhere;margin-top:4px}.line time{float:right;margin-left:5px}.tag{color:#74bdff;font-size:13px;margin-left:7px}.danger{color:#ff8b93;font-size:13px}.empty{padding:32px 18px;text-align:center;color:#acb6c2;background:#161b21;border-radius:16px;margin:16px 0}
form{display:grid;gap:12px;margin:18px 0}input,textarea{width:100%;min-width:0;background:#191e25;border:1px solid #383e47;padding:13px;border-radius:13px;resize:vertical}.primary{display:inline-block;color:white;background:#116bd7;padding:12px 18px;border-radius:25px;font-weight:600;text-align:center}.primary:hover{background:#247feb;color:white}.cover{height:155px;border-radius:22px;background:repeating-radial-gradient(ellipse at 79% 180%,transparent 0 18px,#ffffff22 19px 20px),linear-gradient(120deg,#213254,#236ce4,#71c6ff)}.big{width:86px;height:86px;border:5px solid #090c10;font-size:46px;margin:-43px 20px 8px}.bio{max-width:560px;margin-bottom:20px}.accent{color:#77bfff}#notice{position:fixed;bottom:120px;left:50%;transform:translateX(-50%);padding:14px 20px;border-radius:16px;background:#f7faff;color:#151b22;width:max-content;max-width:90%}.compose{position:sticky;bottom:99px;background:#090c10;padding:10px 0}.compose textarea{height:72px}.compact{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.compact input{flex:1;min-width:140px}
@media(max-width:600px){#shell{padding:0 15px 125px}header{height:73px}.tabs a{font-size:13px;flex:auto}.summary,.tools{gap:9px}.card,.tools>*{padding:15px;border-radius:14px}.tools a,.tools button{font-size:13px;padding:13px;min-height:95px}.card span{font-size:14px}.hero b{font-size:38px}.card:not(.hero) b{font-size:26px}.bars{height:82px;gap:1px}.line{gap:8px}.line .avatar{width:34px;height:34px;font-size:18px}.line time{font-size:11px}.row{gap:6px}h2,.row h1{font-size:19px}}
`;
export const client=String.raw`"use strict";
(() => {
  const root = document.querySelector("#shell"),
    opening = root.innerHTML,
    notice = document.querySelector("#notice"),
    base = "/admin/staff/team";
  const icons = {
    home: "M3 10l9-7 9 7v11h-6v-7H9v7H3z",
    chart: "M4 20V10m8 10V4m8 16v-7",
    chat: "M21 11a9 9 0 0 1-9 9H3l2-4A9 9 0 1 1 21 11Z",
    bell: "M4 17h16l-2-4V9a6 6 0 1 0-12 0v4ZM10 21h4",
    user: "M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21a8 7 0 0 1 16 0",
    team: "M14 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM2 20a8 6 0 0 1 16 0M18 5q6 4 0 7m1 3q3 1 3 5",
    tasks: "M5 3h14v18H5ZM8 12l3 3 5-6",
    arrow: "M5 12h14m-7-7 7 7-7 7",
    back: "M19 12H5m7-7-7 7 7 7",
  };
  const icon = (k) =>
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
    icons[k] +
    '"/></svg>';
  const esc = (x) =>
    String(x ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  let state,
    days = 30,
    version = 0,
    timer,
    busy = false,
    code = "";
  const page = () => location.hash.slice(1) || "home";
  const peer = () => (page().startsWith("chat/") ? page().slice(5) : "");
  const avatar = (h) =>
    '<a class="avatar" aria-label="View @' +
    h +
    '" href="#user/' +
    h +
    '">' +
    h[0].toUpperCase() +
    "</a>";
  const empty = (text) => '<div class="empty">' + text + "</div>";
  function toast(s) {
    notice.textContent = s;
    notice.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => (notice.hidden = true), 4500);
  }
  async function api(data) {
    const res = await fetch(
      base + "/api?days=" + days + "&peer=" + encodeURIComponent(peer()),
      data
        ? {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
          }
        : { signal: AbortSignal.timeout?.(15000) },
    );
    const j = await res.json();
    if (res.status === 401) {
      state = null;
      root.innerHTML =
        '<header><strong>${hubName}</strong></header><h1>Join the team</h1><form data-action="join"><label>Invitation code<input name="code" required autocomplete="off"></label><button class="primary">Join team</button></form><a class="accent" href="/admin/staff">Owner sign-in</a>';
      return null;
    }
    if (!res.ok) throw Error(j.error);
    return j;
  }
  async function load(quiet = false) {
    const n = ++version;
    try {
      const data = await api();
      if (!data || version !== n) return;
      if (
        quiet &&
        (busy ||
          root.querySelector("form:focus-within") ||
          root.querySelector("textarea")?.value)
      )
        return;
      state = data;
      render();
    } catch (e) {
      if (n !== version) return;
      const status = root.querySelector(".opening [role=status]");
      if (status) {
        status.textContent = "We couldn’t load the Hub. Check your connection and try again.";
        return;
      }
      toast(e.message);
    }
  }
  function render() {
    const { h, people, messages, alerts, stats, rate, pings, seen, now } =
      state;
    const find = (id) =>
      people.find((x) => x.handle === id) || {
        handle: id,
        name: id,
        role: "inactive",
      };
    const me = find(h),
      owner = me.role === "owner",
      active = people.filter((x) => !x.pending);
    const tab = page(),
      section = tab.split("/")[0],
      unread = alerts.some((a) => a.id > seen);
    const link = (to, title, key) =>
      '<a href="#' +
      to +
      '" class="' +
      (to === section ? "on" : "") +
      '">' +
      (key ? icon(key) : "") +
      title +
      "</a>";
    const tabs = (items) =>
      '<div class="tabs">' + items.map((x) => link(...x)).join("") + "</div>";
    const peopleList = active.map((x) => avatar(x.handle)).join("");
    const show = (m) => {
      const u = find(m.author);
      return (
        '<article class="line">' +
        avatar(m.author) +
        '<div class="grow"><time>' +
        new Date(m.sent).toLocaleString([], {
          month: "short",
          day: "numeric",
          hour: "numeric",
          minute: "2-digit",
        }) +
        '</time><a href="#user/' +
        m.author +
        '"><strong>' +
        esc(u.name) +
        '</strong></a><span class="tag">' +
        u.role +
        "</span><br><small>@" +
        m.author +
        (m.recipient ? " · Direct" : " · Team") +
        "</small><p>" +
        esc(m.body) +
        "</p></div>" +
        (m.author === h || (!m.recipient && me.role !== "member")
          ? '<button class="danger" data-delete="' + m.id + '">Delete</button>'
          : "") +
        "</article>"
      );
    };
    const nav =
      "<nav>" +
      [
        ["home", "Home", "home"],
        ["team", "People", "team"],
        ["chat", "Chat", "chat"],
        ["alerts", "Alerts", "bell"],
        ["profile", "Profile", "user"],
      ]
        .map((a) => link(...a))
        .join("") +
      "</nav>";
    let content = "";
    if (["home", "performance", "content", "audience"].includes(tab)) {
      const sum = (k) => stats.reduce((s, x) => s + x[k], 0);
      const max = Math.max(1, ...stats.map((x) => x.total));
      const bars =
        '<div class="bars" aria-label="Daily message counts">' +
        Array.from({ length: days }, (_, i) => {
          const day = Math.floor(now / 86400000) - days + i + 1,
            v = stats.find((x) => x.day === day)?.total || 0;
          return (
            '<i title="' +
            new Date(day * 86400000).toISOString().slice(0, 10) +
            " · " +
            v +
            '" style="height:' +
            Math.max(2, (v / max) * 100) +
            '%"></i>'
          );
        }).join("") +
        "</div>";
      content = tabs([
        ["home", "Home"],
        ["performance", "Performance"],
        ["content", "Content"],
        ["audience", "Audience"],
      ]);
      if (tab === "content")
        content +=
          "<h2>Recent team messages</h2>" +
          messages.map(show).join("") +
          link("chat", "Open chat →");
      else if (tab === "audience")
        content +=
          "<h2>Team · " +
          active.length +
          '</h2><div class="line">' +
          peopleList +
          "</div>" +
          link("team", "View people →");
      else {
        content +=
          '<div class="row"><h1>' +
          (tab === "home" ? "Summary" : "Performance") +
          '</h1><select id="days" aria-label="Reporting period">' +
          [7, 30, 90]
            .map(
              (d) =>
                "<option " +
                (days === d ? "selected" : "") +
                ' value="' +
                d +
                '">' +
                d +
                " days</option>",
            )
            .join("") +
          '</select></div><section class="summary"><div class="card hero"><span>Messages</span><b>' +
          sum("total") +
          "</b><small>" +
          sum("mine") +
          " sent by you</small>" +
          bars +
          '</div><div class="card"><span>Teammates</span><b>' +
          active.length +
          '</b></div><div class="card"><span>Mentions</span><b>' +
          sum("mentions") +
          "</b></div></section>";
        if (tab === "performance")
          content +=
            '<div class="row"><h2>Daily activity · UTC</h2></div>' +
            ([...stats]
              .reverse()
              .map(
                (s) =>
                  '<div class="line"><span class="grow">' +
                  new Date(s.day * 86400000).toISOString().slice(0, 10) +
                  "</span>" +
                  s.total +
                  " messages · " +
                  s.mine +
                  " yours</div>",
              )
              .join("") || empty("No messages in this period."));
        else
          content +=
            '<div class="row"><h2>Tools</h2>' +
            '<a href="#team" aria-label="View team">' +
            icon("arrow") +
            "</a>" +
            '</div><div class="tools">' +
            [
              ["chat", "Team chat", "chat"],
              ["alerts", "Notifications", "bell"],
              ["profile", "My profile", "user"],
              ["team", "People", "team"],
              ["performance", "Activity", "chart"],
              [
                owner ? "/admin/staff" : "mentions",
                owner ? "Task list" : "Mentions",
                "tasks",
              ],
            ]
              .map(
                ([to, t, k]) =>
                  '<a href="' +
                  (to.startsWith("/") ? "" : "#") +
                  to +
                  '">' +
                  t +
                  icon(k) +
                  "</a>",
              )
              .join("") +
            "</div>";
      }
    } else if (section === "chat") {
      const target = peer();
      content =
        '<div class="row"><h1>Messages</h1><select id="channel" aria-label="Conversation"><option value="">Team chat</option>' +
        active
          .filter((u) => u.handle !== h)
          .map(
            (u) =>
              '<option value="' +
              u.handle +
              '" ' +
              (target === u.handle ? "selected" : "") +
              ">@" +
              u.handle +
              "</option>",
          )
          .join("") +
        "</select></div><small>" +
        rate +
        " messages · " +
        pings +
        ' @mentions per minute · One person per ping</small><div id="feed">' +
        ([...messages].reverse().map(show).join("") ||
          empty("Start the conversation.")) +
        '</div><form class="compose" data-action="send" data-peer="' +
        esc(target) +
        '"><textarea name="text" required maxlength="1500" aria-label="Message" placeholder="Write a message…"></textarea><button class="primary">Send ' +
        (target ? "direct message" : "to team") +
        "</button></form>";
    } else if (["alerts", "mentions"].includes(tab)) {
      content =
        tabs([
          ["alerts", "All"],
          ["mentions", "Mentions"],
        ]) +
        '<div class="row"><h1>Notifications</h1>' +
        (unread
          ? '<button class="accent" data-read="' +
            alerts[0].id +
            '">Mark all read</button>'
          : "") +
        "</div>" +
        (alerts
          .filter((m) => tab === "alerts" || m.ping === h)
          .map(
            (m) =>
              '<div class="line">' +
              (m.id > seen ? "● " : "") +
              '<a class="grow" href="#chat' +
              (m.recipient ? "/" + m.author : "") +
              '"><b>@' +
              m.author +
              "</b> " +
              (m.ping === h ? "mentioned you" : "sent a direct message") +
              "<p>" +
              esc(m.body) +
              "</p></a></div>",
          )
          .join("") || empty("You’re all caught up."));
    } else if (tab === "team") {
      content =
        "<h1>People</h1>" +
        people
          .map(
            (u) =>
              '<div class="line">' +
              avatar(u.handle) +
              '<div class="grow">' +
              link("user/" + u.handle, esc(u.name)) +
              "<br><small>@" +
              u.handle +
              " · " +
              u.role +
              (u.pending ? " · Invited" : "") +
              "</small></div>" +
              (u.handle === h
                ? ""
                : (!u.pending
                    ? '<a aria-label="Message @' +
                      u.handle +
                      '" href="#chat/' +
                      u.handle +
                      '">' +
                      icon("chat") +
                      "</a>"
                    : "") +
                  (owner
                    ? '<button class="danger" data-remove="' +
                      u.handle +
                      '">Revoke</button>'
                    : "")) +
              "</div>",
          )
          .join("");
      if (owner)
        content +=
          '<div class="row"><h2>Invite a teammate</h2></div><form class="compact" data-action="invite"><input name="handle" aria-label="Handle" placeholder="Username" required><select name="role" aria-label="Role"><option value="member">Member</option><option value="staff">Staff</option></select><button class="primary">Create invite</button></form><small>One use · 24 hours. Sessions last 7 days. Reissue only to the same person, who regains their message history.</small>' +
          (code
            ? '<p>Share privately with your teammate</p><input readonly aria-label="Invitation code" value="' +
              code +
              '"><small>' +
              location.origin +
              base +
              "</small>"
            : "");
    } else {
      const u =
        tab === "profile"
          ? me
          : people.find((u) => "user/" + u.handle === tab) || me;
      content =
        '<div class="cover"></div><div class="avatar big">' +
        u.handle[0].toUpperCase() +
        "</div><h1>" +
        esc(u.name) +
        '</h1><div class="accent">@' +
        u.handle +
        " · " +
        u.role +
        '</div><p class="bio">' +
        esc(u.bio) +
        "</p>";
      if (u === me)
        content +=
          '<form data-action="profile"><label>Display name<input name="name" maxlength="40" required value="' +
          esc(me.name) +
          '"></label><label>Bio<textarea name="bio" maxlength="240">' +
          esc(me.bio) +
          '</textarea></label><button class="primary">Save profile</button></form><button data-logout>Sign out</button>';
      else if (!u.pending)
        content += link("chat/" + u.handle, "Send direct message →");
    }
    root.innerHTML =
      "<header>" +
      (tab === "home"
        ? avatar(h)
        : '<a href="#home" aria-label="Home" class="round">' +
          icon("back") +
          "</a>") +
      '<strong>${hubName}</strong><a class="round" aria-label="Notifications" href="#alerts">' +
      icon("bell") +
      (unread ? '<i class="dot"></i>' : "") +
      "</a></header>" +
      content +
      nav;
  }
  async function write(data) {
    if (busy) return;
    busy = true;
    ++version;
    try {
      if (data.action === "logout" && state.h === "naser") {
        const res = await fetch("/admin/staff/logout", { method: "POST" });
        if (!res.ok) throw Error("Sign out failed");
        location.href = "/admin/staff";
        return;
      }
      const r = await api(data);
      if (!r) return;
      code = r.code || "";
      if (data.action === "profile") toast("Profile saved");
      await load();
      if (data.action === "send")
        window.scrollTo(0, document.body.scrollHeight);
    } catch (e) {
      toast(e.message);
    } finally {
      busy = false;
    }
  }
  root.onsubmit = (e) => {
    e.preventDefault();
    const f = e.target;
    if (f.dataset.action === "send" && f.dataset.peer !== peer()) return;
    write({
      ...Object.fromEntries(new FormData(f)),
      action: f.dataset.action,
      peer: peer(),
    });
  };
  root.onchange = (e) => {
    if (e.target.id === "days") {
      days = Number(e.target.value);
      load();
    }
    if (e.target.id === "channel")
      location.hash = "chat" + (e.target.value ? "/" + e.target.value : "");
  };
  root.onclick = (e) => {
    const a = e.target.dataset;
    if (a.delete && confirm("Delete message?"))
      write({ action: "delete", id: +a.delete });
    if (a.remove && confirm("Revoke access for @" + a.remove + "?"))
      write({ action: "remove", handle: a.remove });
    if (a.read) write({ action: "read", id: +a.read });
    if ("logout" in a) write({ action: "logout" });
  };
  window.onhashchange = () => {
    code = "";
    root.innerHTML = opening;
    scrollTo(0, 0);
    load();
  };
  setInterval(() => {
    if (
      state &&
      !document.hidden &&
      !busy &&
      ["chat", "alerts", "mentions", "home"].includes(page().split("/")[0])
    )
      load(true);
  }, 8000);
  load();
})();
`;
