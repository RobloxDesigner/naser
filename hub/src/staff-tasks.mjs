import { importInquiries } from "./staff-sync.mjs";
import { suggestionsFor } from "./staff-suggestions.mjs";

const COLUMNS = "id, title, notes, project, status, priority, assignee, due_date AS dueDate, updated_at AS updatedAt";
const MAX_BYTES = 16_384;
const validations = {
  title: (value) => value.length > 0 && value.length <= 120 && !/[\r\n]/.test(value),
  notes: (value) => value.length <= 2000,
  assignee: (value) => value.length <= 80 && !/[\r\n]/.test(value),
  project: (value) => ["web", "directory", "siege", "roleplay", "hq", "studio"].includes(value),
  status: (value) => ["todo", "in_progress", "done"].includes(value),
  priority: (value) => ["high", "medium", "low"].includes(value),
  dueDate: (value) => {
    if (!value) return true;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith("0000")) return false;
    const date = new Date(value);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }
};

function reply(data, status = 200, headers = {}) {
  return Response.json(data, { status, headers: {
    "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff",
    "X-Robots-Tag": "noindex, nofollow", ...headers
  } });
}

async function readBody(request) {
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return reply({ error: "Send task details as JSON." }, 415);
  }
  // Cap the body even for streamed requests without a Content-Length header.
  let fields;
  try {
    const reader = request.body.getReader();
    const decoder = new TextDecoder("utf-8", { fatal: true });
    let size = 0;
    let text = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BYTES) {
        await reader.cancel();
        return reply({ error: "Task details are too large." }, 413);
      }
      text += decoder.decode(value, { stream: true });
    }
    fields = JSON.parse(text + decoder.decode());
  } catch {
    return reply({ error: "Could not read task details." }, 400);
  }
  if (!fields || typeof fields !== "object" || Array.isArray(fields) || !Object.keys(fields).length) {
    return reply({ error: "Enter task details." }, 400);
  }
  return fields;
}

async function readTask(request) {
  const fields = await readBody(request);
  if (fields instanceof Response) return fields;
  for (const [key, value] of Object.entries(fields)) {
    if (!Object.hasOwn(validations, key)) return reply({ error: "Unknown task field." }, 400);
    if (typeof value !== "string" || value.includes("\0") || !validations[key](value.trim())) {
      return reply({ error: `Check the task ${key === "dueDate" ? "due date" : key}.` }, 400);
    }
    fields[key] = value.trim();
  }
  if (request.method === "POST" && (!fields.title || !fields.project)) {
    return reply({ error: "Enter a title and choose a project." }, 400);
  }
  return fields;
}

// The hub router verifies the owner session before calling this handler.
export async function handleStaffTasks(request, env, path) {
  const collection = path === "/api/admin/tasks";
  const inquiries = !!env.DIRECTORY && path === "/api/admin/tasks/inquiries";
  const id = path.match(/^\/api\/admin\/tasks\/([a-f0-9]{32})$/)?.[1];
  const { method } = request;
  if (!collection && !id && !inquiries) return reply({ error: "Task not found." }, 404);
  const allowed = inquiries ? ["POST"] : collection ? ["GET", "POST"] : ["PATCH", "DELETE"];
  if (!allowed.includes(method)) {
    return reply({ error: "Method not allowed." }, 405, { Allow: allowed.join(", ") });
  }
  if (method !== "GET" && request.headers.get("Origin") !== new URL(request.url).origin) {
    return reply({ error: "Make changes from the staff hub." }, 403);
  }

  try {
    const db = env.DB;
    if (inquiries) {
      const body = await readBody(request);
      if (body instanceof Response) return body;
      if (Object.keys(body).length !== 1 || !await importInquiries(db, body.inquiries)) {
        return reply({ error: "Check the inquiry references." }, 400);
      }
      return reply({ ok: true });
    }
    if (method === "GET") {
      const { results } = await db.prepare(`SELECT ${COLUMNS} FROM staff_tasks ORDER BY sequence DESC`).all();
      const sync = env.DIRECTORY ? await db.prepare(
        "SELECT last_checked_at, last_failed_at FROM staff_sync_state WHERE id = 1"
      ).first() : null;
      return reply({
        tasks: results, suggestions: suggestionsFor(results, Date.now()),
        lastCheckedAt: sync?.last_checked_at ?? null, requestsEnabled: !!sync,
        checkFailed: !!sync?.last_failed_at && (!sync.last_checked_at || sync.last_failed_at > sync.last_checked_at)
      });
    }
    if (method === "DELETE") {
      const removed = await db.prepare("DELETE FROM staff_tasks WHERE id = ? RETURNING id").bind(id).first();
      return removed ? reply({ ok: true }) : reply({ error: "Task not found." }, 404);
    }
    const fields = await readTask(request);
    if (fields instanceof Response) return fields;
    const { title, notes, project, status, priority, assignee, dueDate } = fields;
    if (method === "POST") {
      const task = await db.prepare(`INSERT INTO staff_tasks (title, notes, project, status, priority, assignee, due_date)
        VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING ${COLUMNS}`)
        .bind(title, notes ?? "", project, status ?? "todo", priority ?? "medium", assignee ?? "", dueDate ?? "").first();
      return reply({ task }, 201);
    }
    // A partial edit only writes supplied fields. An empty string clears an optional field.
    const task = await db.prepare(`UPDATE staff_tasks SET
      title = coalesce(?, title), notes = coalesce(?, notes), project = coalesce(?, project),
      status = coalesce(?, status), priority = coalesce(?, priority), assignee = coalesce(?, assignee),
      due_date = coalesce(?, due_date), updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
      WHERE id = ? RETURNING ${COLUMNS}`)
      .bind(title ?? null, notes ?? null, project ?? null, status ?? null, priority ?? null,
        assignee ?? null, dueDate ?? null, id).first();
    return task ? reply({ task }) : reply({ error: "Task not found." }, 404);
  } catch {
    return reply({ error: "Task storage is unavailable. Try again later." }, 503);
  }
}
