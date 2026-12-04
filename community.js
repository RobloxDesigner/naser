// Community lobby, shoutouts, and the staff-control cards. Text is set with textContent only.
(() => {
  const $ = (id) => document.getElementById(id);
  const HANDLE = /^[a-z0-9_]{3,20}$/;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const handleFromPath = location.pathname === "/" ? "naser" : ((location.pathname.match(/^\/u\/([A-Za-z0-9_]{3,20})\/?$/) || [])[1] || "");

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }
  function token() {
    const key = "naser-here";
    try {
      let value = sessionStorage.getItem(key);
      if (!/^[a-f0-9]{16}$/.test(value || "")) {
        value = Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, "0")).join("");
        sessionStorage.setItem(key, value);
      }
      return value;
    } catch { return "c".repeat(16); }
  }
  async function post(url, body) {
    const response = await fetch(url, { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "That didn't work");
    return data;
  }

  function paintMeter(node, bar, value) {
    const n = Math.max(0, Math.min(100, Number(value) || 0));
    if (node) node.setAttribute("aria-valuenow", String(n));
    if (bar) bar.style.width = n + "%";
  }
  function personLink(handle, name) {
    const a = el("a", "text-link", name || handle);
    if (HANDLE.test(handle)) a.href = "/u/" + handle;
    return a;
  }
  function burst(kind) {
    const host = $("cm-burst");
    if (!host || reduced || !/^(confetti|hype|fire|gg)$/.test(kind)) {
      const status = $("cm-live-status");
      if (status) status.textContent = kind === "gg" ? "GG" : "Reaction sent";
      return;
    }
    const colors = { confetti: ["#a79dff", "#78f2ac", "#ffd36e", "#ff8fab"], hype: ["#a79dff", "#c7b8ff"], fire: ["#ff8a3d", "#ffd36e"], gg: ["#78f2ac", "#4fd1ff"] };
    for (let i = 0; i < 14; i++) {
      const bit = el("i", "cm-bit");
      bit.style.left = Math.random() * 100 + "%";
      bit.style.background = colors[kind][i % colors[kind].length];
      bit.style.animationDelay = (i * 0.02) + "s";
      host.append(bit);
      setTimeout(() => bit.remove(), 1200);
    }
  }

  const lobby = $("cm-log");
  if (lobby) {
    const seen = new Set();
    let me = { signedIn: false };
    let pollTimer = 0;
    const status = $("cm-status");
    const live = $("cm-live-status");
    function schedule(ms) { clearTimeout(pollTimer); pollTimer = setTimeout(pull, ms); }
    function renderMessages(messages) {
      const ids = new Set((messages || []).map((m) => m.id));
      for (const row of [...lobby.children]) if (!ids.has(Number(row.dataset.id))) row.remove();
      let added = false;
      for (const message of messages || []) {
        if (lobby.querySelector('[data-id="' + message.id + '"]')) continue;
        const li = el("li", "cm-msg");
        li.dataset.id = String(message.id);
        const who = personLink(message.handle, message.name);
        const body = el("p", "", message.body);
        li.append(who, body);
        if (me.signedIn && message.handle && message.handle !== me.handle) {
          const report = el("button", "button cm-mini", "Report");
          report.type = "button";
          report.addEventListener("click", () => post("/api/community/report", { messageId: message.id, reason: "spam" }).then(() => { status.textContent = "Report sent."; }).catch((error) => { status.textContent = error.message; }));
          li.append(report);
        }
        if (me.staff) {
          const del = el("button", "button cm-mini", "Delete");
          del.type = "button";
          del.addEventListener("click", () => post("/api/community/moderate", { action: "delete", messageId: message.id }).then(() => li.remove()).catch((error) => { status.textContent = error.message; }));
          li.append(del);
        }
        lobby.append(li);
        added = true;
      }
      $("cm-empty").hidden = lobby.children.length > 0;
      if (added) lobby.scrollTop = lobby.scrollHeight;
    }
    function renderPoll(poll) {
      const host = $("cm-poll");
      host.replaceChildren();
      if (!poll) { host.append(el("p", "muted", "No poll right now.")); return; }
      host.append(el("p", "", poll.question));
      (poll.options || []).forEach((option, index) => {
        const row = el("div", "cm-choice");
        const button = el("button", "button", option);
        button.type = "button";
        button.disabled = poll.closed || poll.voted != null || !me.signedIn;
        if (poll.voted === index) button.classList.add("primary");
        button.addEventListener("click", () => post("/api/community/vote", { option: index }).then((data) => renderPoll(data.poll)).catch((error) => { status.textContent = error.message; }));
        const count = (poll.counts && poll.counts[index]) || 0;
        row.append(button, el("span", "muted small", String(count)));
        host.append(row);
      });
    }
    function renderSpot(spot) {
      const host = $("cm-spot");
      host.replaceChildren();
      if (!spot) { host.textContent = "No one has opted in yet."; return; }
      host.append(personLink(spot.handle, spot.name), el("p", "muted", spot.bio || ""));
    }
    function renderPeople(people) {
      const list = $("cm-people");
      list.replaceChildren();
      for (const person of people || []) {
        const li = el("li");
        li.append(personLink(person.handle, person.name), el("p", "muted small", person.bio || ""));
        list.append(li);
      }
      if (!list.children.length) list.append(el("li", "muted", "Nobody has opted in yet."));
    }
    async function pull() {
      try {
        await post("/api/community/here", { token: token() }).catch(() => {});
        const response = await fetch("/api/community/live", { credentials: "same-origin" });
        if (!response.ok) throw new Error("Live updates are paused. Still checking.");
        const data = await response.json();
        $("cm-here").textContent = String(data.here ?? 0);
        $("cm-members").textContent = String(data.members ?? 0);
        paintMeter($("cm-hype"), $("cm-hype-bar"), data.hype);
        renderMessages(data.messages);
        renderPoll(data.poll);
        renderSpot(data.spotlight);
        for (const item of data.bursts || []) if (!seen.has(item.id)) { seen.add(item.id); burst(item.kind); }
        if (live) live.textContent = data.degraded ? "Running in a lighter mode." : "Lobby is live.";
        schedule(4000);
      } catch (error) {
        if (live) live.textContent = error.message;
        schedule(12000);
      }
    }
    $("cm-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const body = $("cm-body").value;
      post("/api/community/messages", { body }).then(() => { $("cm-body").value = ""; $("cm-count").textContent = "0/280"; pull(); }).catch((error) => { status.textContent = error.message; });
    });
    $("cm-body").addEventListener("input", () => { $("cm-count").textContent = $("cm-body").value.length + "/280"; });
    document.querySelectorAll("[data-kind]").forEach((button) => button.addEventListener("click", () => {
      post("/api/community/burst", { kind: button.dataset.kind }).then((data) => { if (!data.dropped) burst(button.dataset.kind); paintMeter($("cm-hype"), $("cm-hype-bar"), data.hype); }).catch((error) => { status.textContent = error.message; });
    }));
    $("cm-random").addEventListener("click", () => {
      fetch("/api/community/random").then((r) => r.json()).then((data) => {
        if (data.profile && HANDLE.test(data.profile.handle)) location.href = "/u/" + data.profile.handle;
        else status.textContent = "Nobody has opted in yet.";
      }).catch(() => { status.textContent = "Visit a member is unavailable."; });
    });
    const pollForm = $("cm-poll-form");
    fetch("/api/community/me", { credentials: "same-origin" }).then((r) => r.json()).then((data) => {
      me = data || me;
      $("cm-form").hidden = !me.signedIn;
      $("cm-signin").hidden = !!me.signedIn;
      if (pollForm) pollForm.hidden = !me.staff;
    }).catch(() => { $("cm-signin").hidden = false; }).finally(pull);
    if (pollForm) pollForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const options = $("cm-poll-options").value.split("\n").map((line) => line.trim()).filter(Boolean);
      post("/api/community/poll", { question: $("cm-poll-q").value, options, minutes: 30 }).then((data) => renderPoll(data.poll)).catch((error) => { status.textContent = error.message; });
    });
    fetch("/api/community/discover").then((r) => r.json()).then((data) => renderPeople(data.people)).catch(() => renderPeople([]));
    try {
      const socket = new WebSocket((location.protocol === "https:" ? "wss://" : "ws://") + location.host + "/api/community/ws");
      socket.onmessage = (event) => { try { const data = JSON.parse(event.data); if (data.type === "burst") burst(data.burst?.kind); } catch { /* ignore */ } };
      socket.onerror = () => { try { socket.close(); } catch { /* polling remains */ } };
    } catch { /* polling remains */ }
  }

  if ($("kudos") && handleFromPath) {
    const list = $("kudos-list");
    const note = $("kudos-msg");
    fetch("/api/community/kudos?handle=" + encodeURIComponent(handleFromPath.toLowerCase())).then((r) => r.json()).then((data) => {
      $("kudos-count").textContent = (data.total || 0) + " shoutout" + ((data.total || 0) === 1 ? "" : "s");
      list.replaceChildren();
      for (const item of data.items || []) {
        const li = el("li");
        li.append(personLink(item.handle, item.name), item.note ? el("p", "", item.note) : el("span"));
        list.append(li);
      }
    }).catch(() => { $("kudos-count").textContent = "Shoutouts are unavailable."; });
    fetch("/api/community/me", { credentials: "same-origin" }).then((r) => r.json()).then((me) => {
      if (me.signedIn && me.handle !== handleFromPath.toLowerCase()) $("kudos-form").hidden = false;
    }).catch(() => {});
    $("kudos-form").addEventListener("submit", (event) => {
      event.preventDefault();
      post("/api/community/kudos", { handle: handleFromPath.toLowerCase(), note: $("kudos-note").value }).then(() => { note.textContent = "Shoutout sent."; $("kudos-form").hidden = true; }).catch((error) => { note.textContent = error.message; });
    });
  }

  const desk = $("staff-control");
  if (desk) {
    const say = (text) => { const node = $("staff-status"); if (node) node.textContent = text; };
    const control = (body) => post("/api/staff/control", body).then(() => say("Done.")).catch((error) => say(error.message));
    fetch("/api/staff/control", { credentials: "same-origin" }).then((r) => r.json()).then((data) => {
      const list = $("staff-commands");
      if (list) {
        list.replaceChildren();
        for (const command of data.commands || []) {
          const li = el("li");
          const box = document.createElement("input");
          box.type = "checkbox";
          box.checked = command.enabled !== false;
          box.setAttribute("aria-label", command.name);
          li.append(box, el("span", "", " /" + command.name));
          list.append(li);
        }
        list.addEventListener("change", () => {
          const disabled = [...list.querySelectorAll("input")].filter((box) => !box.checked).map((box) => box.getAttribute("aria-label"));
          control({ action: "bot-commands", disabled });
        });
      }
      const bot = $("staff-bot");
      if (bot) bot.textContent = data.bot?.configured
        ? "Bot " + (data.bot.username || "is configured") + ". The token stays on the server. Status: " + (data.bot.status || "not set") + "."
        : "The bot token is not set on this Worker yet. It is never shown here.";
      const audit = $("staff-audit");
      if (audit && data.audit) {
        audit.replaceChildren();
        for (const row of data.audit) audit.append(el("li", "", (row.ok ? "ok" : "no") + " " + row.action + " " + (row.target || "")));
        const empty = $("staff-audit-empty");
        if (empty) empty.hidden = audit.children.length > 0;
      }
      if (!data.stepUp && $("staff-stepup")) $("staff-stepup").hidden = false;
    }).catch(() => {});
    fetch("/api/community/live", { credentials: "same-origin" }).then((r) => r.json()).then((data) => {
      const queue = $("staff-chat-queue");
      if (!queue) return;
      queue.replaceChildren();
      for (const message of data.messages || []) queue.append(el("li", "", (message.name || "Member") + ": " + message.body));
      const empty = $("staff-chat-empty");
      if (empty) empty.hidden = queue.children.length > 0;
    }).catch(() => {});
    const mod = $("staff-mod-form");
    if (mod) mod.addEventListener("submit", (event) => {
      event.preventDefault();
      const body = new FormData(mod);
      const action = event.submitter?.value || "timeout";
      control({ action, handle: body.get("handle"), reason: body.get("reason"), minutes: action === "timeout" ? 10 : undefined });
    });
    const role = $("staff-role-form");
    if (role) role.addEventListener("submit", (event) => {
      event.preventDefault();
      const body = new FormData(role);
      control({ action: event.submitter?.value || "role-add", handle: body.get("handle"), role: body.get("role") });
    });
    const statusForm = $("staff-status-form");
    if (statusForm) statusForm.addEventListener("submit", (event) => {
      event.preventDefault();
      control({ action: "bot-status", status: new FormData(statusForm).get("status") });
    });
    const spot = $("staff-spot-form");
    if (spot) spot.addEventListener("submit", (event) => {
      event.preventDefault();
      control({ action: "spotlight", handle: new FormData(spot).get("handle") });
    });
    const poll = $("staff-poll-form");
    if (poll) poll.addEventListener("submit", (event) => {
      event.preventDefault();
      const body = new FormData(poll);
      const options = String(body.get("options") || "").split("\n").map((line) => line.trim()).filter(Boolean);
      post("/api/community/poll", { question: body.get("question"), options, minutes: 30 }).then(() => say("Poll started.")).catch((error) => say(error.message));
    });
  }

  const feature = $("cm-feature");
  if (feature) {
    const msg = $("cm-opt-msg");
    const discover = $("cm-opt-discover");
    const spotlight = $("cm-opt-spotlight");
    fetch("/api/community/me", { credentials: "same-origin" }).then((r) => r.json()).then((me) => {
      if (!me.signedIn) { feature.hidden = true; return; }
      discover.checked = !!me.discover;
      spotlight.checked = !!me.spotlight;
    }).catch(() => { feature.hidden = true; });
    const save = () => post("/api/community/prefs", { discover: discover.checked, spotlight: spotlight.checked })
      .then(() => { msg.textContent = "Saved. You can turn this off any time."; })
      .catch((error) => { msg.textContent = error.message; });
    discover.addEventListener("change", save);
    spotlight.addEventListener("change", save);
  }
})();
