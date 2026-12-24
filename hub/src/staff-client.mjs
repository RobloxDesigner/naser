// Same-origin browser script. Never interpolate task contents into markup.
export const STAFF_JS = String.raw`"use strict";
const $ = (id) => document.getElementById(id);
const all = (selector) => [...document.querySelectorAll(selector)];
const route = document.currentScript?.getAttribute("src") === "/admin/staff/staff-hub.js"
  ? "/admin/staff/tasks" : "/api/admin/tasks";

async function api(path, method = "GET", data) {
  let response, result;
  try {
    response = await fetch(path, {
      method, headers: data ? { "Content-Type": "application/json" } : {},
      body: data ? JSON.stringify(data) : undefined
    });
    result = await response.json();
  } catch {
    throw new Error("Could not reach the staff hub. Check your connection and try again.");
  }
  if (!response.ok) {
    if (response.status === 401 && !$("login")) location.reload();
    throw new Error(result.error || "Please try again.");
  }
  return result;
}

if ($("login")) {
  $("login").onsubmit = async (event) => {
    event.preventDefault();
    const button = event.target.querySelector("button");
    button.disabled = true;
    try {
      await api("/api/admin/login", "POST", Object.fromEntries(new FormData(event.target)));
      location.reload();
    } catch (error) {
      $("login-error").textContent = error.message;
      button.disabled = false;
    }
  };
} else {
  start();
}

function node(tag, cls, text) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text !== undefined) el.textContent = text;
  return el;
}
function icon(id) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const use = document.createElementNS(svg.namespaceURI, "use");
  use.setAttribute("href", "#i-" + id);
  svg.setAttribute("class", "icon");
  svg.setAttribute("aria-hidden", "true");
  svg.append(use);
  return svg;
}
function options(select, labels) {
  for (const [value, label] of Object.entries(labels)) select.add(new Option(label, value));
}
function start() {
  let tasks = [], page, mode = "list", editing, timer, busy = false, loaded = false;
  const projectLinks = Object.fromEntries(all("nav [data-url]").map(a => [a.hash.slice(1), a]));
  const projects = Object.fromEntries(Object.entries(projectLinks).map(([key, a]) => [key, a.textContent]));
  const priorities = { high: "High", medium: "Medium", low: "Low" };
  const statuses = { todo: "To do", in_progress: "In progress", done: "Completed" };
  const labels = { dashboard: "Dashboard", tasks: "All tasks", links: "Official links", ...projects };
  const fields = $("form").elements;
  const local = { timeZone: "America/New_York" };
  const today = () => new Date().toLocaleDateString("sv-SE", local);
  const mobile = matchMedia("(max-width: 960px)");

  for (const [key, choices] of Object.entries({project: projects, priority: priorities, status: statuses})) {
    options(fields[key], choices);
    options($(key), choices);
  }
  function notify(text) {
    clearTimeout(timer);
    $("toast").textContent = text;
    timer = setTimeout(() => $("toast").textContent = "", 3000);
  }
  function showNav(open, focus = true) {
    $("nav").hidden = !open;
    $("toggle").setAttribute("aria-expanded", open);
    $("shade").hidden = !open || !mobile.matches;
    $("main").inert = !$("shade").hidden;
    if (!$("shade").hidden) $("close-nav").focus();
    if (!open && focus) $("toggle").focus();
  }
  function closeMobile() {
    if (mobile.matches) showNav(false);
  }
  mobile.onchange = () => showNav(!mobile.matches, false);
  mobile.onchange();
  $("toggle").onclick = () => showNav($("nav").hidden);
  $("close-nav").onclick = $("shade").onclick = closeMobile;
  $("nav").onclick = (e) => { if (e.target.closest("a")) closeMobile(); };
  document.addEventListener("keydown", (e) => {
    if ($("editor").open) return;
    if (e.key === "Escape") closeMobile();
    if (e.key === "/" && !e.ctrlKey && !e.metaKey && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) {
      e.preventDefault();
      closeMobile();
      $("search").focus();
    }
  });
  $("logout").onclick = async () => {
    try {
      await api("/api/admin/logout", "POST");
      location.replace("/admin/staff");
    } catch (error) { notify(error.message); }
  };
  for (const button of all(".copy")) {
    button.onclick = async () => {
      const link = button.previousElementSibling;
      const url = new URL(link.getAttribute("href"), "https://naser.trade").href;
      try {
        await navigator.clipboard.writeText(url);
        notify("Link copied");
      } catch { window.prompt("Copy this link", url); }
    };
  }
  function setLink(link, project) {
    const a = projectLinks[project];
    link.href = a.dataset.url;
    link.textContent = a.dataset.action;
    link.append(icon("arrow"));
  }
  function resetFilters() {
    for (const key of ["status", "priority", "project", "due", "search"]) $(key).value = "";
    $("sort").value = "new";
  }
  function showFilters(visible) {
    $("filter-bar").hidden = !visible;
    $("filters").setAttribute("aria-expanded", visible);
  }
  function navigate() {
    const slug = location.hash.slice(1);
    if (slug === "main" && page) return;
    page = Object.hasOwn(labels, slug) ? slug : "dashboard";
    resetFilters();
    showFilters(false);
    const project = Object.hasOwn(projects, page);
    $("current").textContent = labels[page];
    document.title = labels[page] + " · Naser LLC Staff Hub";
    for (const a of all('nav a[href^="#"]')) {
      if (a.hash === "#" + page) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    }
    $("overview").hidden = page !== "dashboard";
    $("work").hidden = page === "links";
    $("resources").hidden = page !== "links";
    $("intro").hidden = page === "dashboard";
    $("intro").querySelector("h1").textContent = labels[page];
    $("intro").querySelector("p").textContent = project ? projectLinks[page].dataset.description :
      page === "links" ? "Naser LLC websites, social accounts and community servers." : "Tasks from all six Naser LLC projects.";
    const link = $("intro").querySelector("a");
    link.hidden = !project;
    if (project) setLink(link, page);
    $("project").hidden = project;
    $("search").disabled = page === "links";
    $("search").parentElement.hidden = page === "links";
    $("refresh").hidden = page === "links";
    render();
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", navigate);
  window.addEventListener("pageshow", e => { if (e.persisted) location.reload(); });

  function matchesMetric(task, key) {
    if (key === "open") return task.status !== "done";
    if (key === "high") return task.priority === "high" && task.status !== "done";
    return key === task.status;
  }
  function metricSelected(key) {
    return $("status").value === (key === "high" ? "open" : key) &&
      $("priority").value === (key === "high" ? "high" : "") &&
      !$("due").value && !$("project").value && !$("search").value;
  }
  for (const button of all(".metric")) {
    button.onclick = () => {
      const key = button.dataset.metric;
      const active = metricSelected(key);
      resetFilters();
      if (!active) {
        $("status").value = key === "high" ? "open" : key;
        if (key === "high") $("priority").value = "high";
      }
      showFilters(!active);
      render();
    };
  }
  for (const button of all("[data-mode]")) {
    button.onclick = () => {
      mode = button.dataset.mode;
      for (const b of all("[data-mode]")) b.setAttribute("aria-pressed", b === button);
      render();
    };
  }
  $("filters").onclick = () => showFilters($("filter-bar").hidden);
  $("reset").onclick = () => { resetFilters(); render(); };
  for (const input of all("#filter-bar select, #sort, #search")) input.oninput = render;

  function visibleTasks() {
    const search = $("search").value.trim().toLowerCase();
    const status = $("status").value;
    const project = Object.hasOwn(projects, page) ? page : $("project").value;
    const date = today();
    const filtered = tasks.filter(t => {
      if (project && t.project !== project) return false;
      if ($("priority").value && t.priority !== $("priority").value) return false;
      if (status && !matchesMetric(t, status)) return false;
      if (search && ![t.title, projects[t.project], t.assignee, t.notes].join(" ").toLowerCase().includes(search)) return false;
      switch ($("due").value) {
        case "late": return t.dueDate && t.dueDate < date && t.status !== "done";
        case "today": return t.dueDate === date;
        case "scheduled": return Boolean(t.dueDate);
        case "none": return !t.dueDate;
        default: return true;
      }
    });
    const rank = Object.keys(priorities);
    switch ($("sort").value) {
      case "name": return filtered.sort((a, b) => a.title.localeCompare(b.title));
      case "priority": return filtered.sort((a, b) => rank.indexOf(a.priority) - rank.indexOf(b.priority));
      case "project": return filtered.sort((a, b) => projects[a.project].localeCompare(projects[b.project]));
      case "due": return filtered.sort((a, b) => (a.dueDate || "z").localeCompare(b.dueDate || "z"));
      case "recent": return filtered.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      default: return filtered;
    }
  }
  $("copy-list").onclick = async () => {
    const lines = visibleTasks().map(t => {
      // Keep notes and assignments private. Break mentions if pasted into Discord.
      const title = t.title.replaceAll("@", "@\u200b");
      return "- " + title + " · " + projects[t.project] + " · " + priorities[t.priority] + " · " + statuses[t.status];
    });
    const text = lines.join("\n");
    try {
      await navigator.clipboard.writeText(text);
      notify(lines.length === 1 ? "1 task copied" : lines.length + " tasks copied");
    } catch {
      window.prompt("Copy these tasks", text);
    }
  };
  function taskRow(t) {
    const row = node("article", "row " + t.status);
    const name = node("div", "name");
    const check = node("input");
    check.type = "checkbox";
    check.checked = t.status === "done";
    check.setAttribute("aria-label", (check.checked ? "Reopen " : "Complete ") + t.title);
    check.onchange = () => change(t.id, "PATCH", { status: check.checked ? "done" : "todo" });
    const title = node("button", "title", t.title);
    title.onclick = () => edit(t);
    const desc = node("div");
    desc.append(title);
    if (t.assignee || t.dueDate) {
      const info = node("small", "details");
      if (t.assignee) info.append(node("span", "", t.assignee));
      if (t.dueDate) {
        const date = new Date(t.dueDate).toLocaleDateString("en-US", { timeZone: "UTC", dateStyle: "medium" });
        const late = t.status !== "done" && t.dueDate < today();
        info.append(node("span", late ? "late" : "", (late ? "Overdue · " : "Due ") + date));
      }
      desc.append(info);
    }
    name.append(check, desc);
    const project = node("a", "project", projects[t.project]);
    project.href = "#" + t.project;
    project.prepend(node("i", "dot " + t.project));
    const priority = node("span", "priority " + t.priority, priorities[t.priority]);
    const bars = node("span", "bars");
    bars.append(node("i"), node("i"), node("i"));
    priority.prepend(bars);
    const progress = node("label", "progress", statuses[t.status]);
    const select = node("select");
    select.setAttribute("aria-label", "Status of " + t.title);
    options(select, statuses);
    select.value = t.status;
    select.onchange = () => change(t.id, "PATCH", { status: select.value });
    progress.prepend(node("i"));
    progress.append(icon("down"), select);
    const button = node("button", "plain edit");
    button.setAttribute("aria-label", "Edit " + t.title);
    button.title = "Edit task";
    button.append(icon("edit"));
    button.onclick = title.onclick;
    row.append(name, project, priority, progress, button);
    return row;
  }
  function render() {
    const now = new Date();
    const hour = Number(now.toLocaleString("en-US", { ...local, hour: "2-digit", hourCycle: "h23" }));
    $("greeting").textContent = "Good " + (hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening") + ", Naser";
    $("date").textContent = now.toLocaleDateString("en-US", { ...local, dateStyle: "full" });
    if (!loaded) return;
    $("total").textContent = tasks.length;
    const open = tasks.filter(t => t.status !== "done");
    const count = new Set(open.map(t => t.project)).size;
    $("summary").textContent = open.length ? "You have " + open.length + " open task" + (open.length === 1 ? "" : "s") +
      " across " + count + " project" + (count === 1 ? "." : "s.") : "You're all caught up. No open tasks.";
    for (const b of all(".metric")) {
      b.querySelector("strong").textContent = tasks.filter(t => matchesMetric(t, b.dataset.metric)).length;
      b.setAttribute("aria-pressed", metricSelected(b.dataset.metric));
    }
    const visible = visibleTasks();
    $("matches").textContent = visible.length;
    $("copy-list").disabled = visible.length === 0;
    $("filters").classList.toggle("active", ["project", "status", "priority", "due"].some(k => $(k).value));
    $("sort").parentElement.classList.toggle("active", $("sort").value !== "new");
    $("work").querySelector("h2").textContent = mode === "list" ? "Task list" : "Task board";
    const results = $("results");
    results.className = mode;
    results.replaceChildren();
    if (!visible.length) {
      const empty = node("div", "empty", tasks.length ? "No tasks match this view." : "No tasks yet.");
      const action = node("button", "", "New task");
      action.onclick = () => edit();
      if (["project", "status", "priority", "due", "search"].some(k => $(k).value)) {
        action.textContent = "Clear filters";
        action.onclick = $("reset").onclick;
      }
      empty.append(action);
      results.append(empty);
    } else if (mode === "list") {
      const headings = node("div", "columns");
      for (const text of ["Task name", "Project", "Priority", "Status"]) headings.append(node("span", "", text));
      results.append(headings, ...visible.map(taskRow));
    } else {
      for (const [key, text] of Object.entries(statuses)) {
        const column = node("section", "lane " + key);
        const items = visible.filter(t => t.status === key);
        const heading = node("h3", "", text);
        heading.append(node("span", "count", items.length));
        column.append(heading, ...items.map(taskRow));
        if (!items.length) column.append(node("p", "", "No tasks"));
        results.append(column);
      }
    }
  }
  function edit(task) {
    editing = task;
    $("form-error").textContent = "";
    $("heading").textContent = task ? "Edit task" : "New task";
    $("save").textContent = task ? "Save changes" : "Create task";
    $("delete").hidden = !task;
    $("form").reset();
    const initial = task || {
      project: Object.hasOwn(projects, page) ? page : $("project").value || "web",
      priority: $("priority").value || "medium",
      status: Object.hasOwn(statuses, $("status").value) ? $("status").value : "todo"
    };
    for (const [name, value] of Object.entries(initial)) {
      const field = fields.namedItem(name);
      if (field) field.value = value;
    }
    fields.project.onchange();
    $("editor").showModal();
  }
  fields.project.onchange = () => setLink($("project-link"), fields.project.value);
  $("add").onclick = () => edit();
  $("close").onclick = $("cancel").onclick = () => $("editor").close();
  $("editor").oncancel = event => { if (busy) event.preventDefault(); };
  $("delete").onclick = () => {
    if (editing && confirm("Delete “" + editing.title + "”? This cannot be undone.")) change(editing.id, "DELETE");
  };
  $("form").onsubmit = e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    if (editing) for (const key of Object.keys(data)) if (data[key] === editing[key]) delete data[key];
    if (!Object.keys(data).length) return $("editor").close();
    change(editing?.id, editing ? "PATCH" : "POST", data);
  };
  function setBusy(state) {
    busy = state;
    for (const el of all("#refresh, #add, #form button, #form input, #form textarea, #form select")) el.disabled = state;
    $("results").inert = state;
  }
  async function change(id, method, data) {
    if (busy) return;
    setBusy(true);
    $("form-error").textContent = $("error").textContent = "";
    try {
      const result = await api(route + (id ? "/" + id : ""), method, data);
      if (method === "POST") tasks.unshift(result.task);
      else if (method === "DELETE") tasks = tasks.filter(t => t.id !== id);
      else tasks = tasks.map(t => t.id === id ? result.task : t);
      $("editor").close();
      if (method === "POST" && (page === "links" || !visibleTasks().some(t => t.id === result.task.id))) {
        resetFilters();
        if (page !== "dashboard") location.hash = "tasks";
      }
      notify(method === "DELETE" ? "Task deleted" : method === "POST" ? "Task created" : "Task updated");
      if (!loaded) await load();
    } catch (error) {
      if ($("editor").open) $("form-error").textContent = error.message;
      else $("error").textContent = error.message;
    } finally {
      setBusy(false);
      render();
    }
  }
  async function load() {
    setBusy(true);
    try {
      tasks = (await api(route)).tasks;
      loaded = true;
      $("error").textContent = "";
      render();
      return true;
    } catch (error) {
      $("error").textContent = error.message + " Use Refresh to retry.";
      if (!loaded) $("summary").textContent = "Tasks couldn't be loaded.";
      return false;
    } finally { setBusy(false); }
  }
  $("refresh").onclick = async () => { if (await load()) notify("Tasks refreshed"); };
  navigate();
  load();
}
`;
