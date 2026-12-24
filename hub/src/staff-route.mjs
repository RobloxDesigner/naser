// Narrow deployment for the live domain. Login, logout and all public routes
// stay on the existing hub. No owner password or signing key is held here.
import { staffPage, staffAsset } from "./staff-page.mjs";
import { handleStaffTasks } from "./staff-tasks.mjs";

const ORIGIN = "https://naser.trade";
const BASE = "/admin/staff";
const TASKS = BASE + "/tasks";
const PRIVATE = {
  "cache-control": "no-store", "x-robots-tag": "noindex, nofollow",
  "x-content-type-options": "nosniff", "strict-transport-security": "max-age=31536000"
};

function error(status, message) {
  return Response.json({ error: message }, { status, headers: PRIVATE });
}

// The existing hub's owner-only HEAD route checks the signed session. Require
// its private JSON response and an unsigned 401 control, even on repeated reads.
// No responses, directory data, credentials or authorization results are cached.
async function checkOwner(hub, cookie) {
  const result = await hub.fetch(new Request(ORIGIN + "/api/directory/admin", {
    method: "HEAD", redirect: "manual", headers: cookie ? { cookie } : {}
  }));
  await result.body?.cancel();
  if (!/^application\/json(?:;|$)/i.test(result.headers.get("content-type") || "") ||
      !/\bno-store\b/i.test(result.headers.get("cache-control") || "") ||
      !/\bnoindex\b/i.test(result.headers.get("x-robots-tag") || "")) {
    throw new Error("Unexpected owner check response");
  }
  return result.status;
}

async function signedIn(request, hub) {
  const cookies = (request.headers.get("cookie") || "").split(";").map(c => c.trim())
    .filter(c => c.startsWith("naser_owner_session="));
  if (cookies.length !== 1 || !/^naser_owner_session=v1\.\d{13}\.[A-Za-z0-9_-]{43}$/.test(cookies[0])) return false;
  const status = await checkOwner(hub, cookies[0]);
  if (status === 401) return false;
  if (status !== 200 || await checkOwner(hub) !== 401) throw new Error("Owner check unavailable");
  return true;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    const page = path === BASE || path === BASE + "/";
    const asset = path === BASE + "/staff-hub.js" || path === BASE + "/staff-hub.css";
    const tasks = path === TASKS || path.startsWith(TASKS + "/");
    if (url.origin !== ORIGIN || !(page || asset || tasks)) return error(404, "Not found.");
    if (!tasks && !["GET", "HEAD"].includes(request.method)) return error(405, "Method not allowed.");
    if (asset) return staffAsset(request, path);

    let authenticated;
    try {
      authenticated = await signedIn(request, env.HUB);
    } catch {
      return error(503, "Owner verification is temporarily unavailable. Please try again.");
    }
    if (page) return staffPage(request, authenticated, true);
    if (!authenticated) return error(401, "Sign in required.");
    return handleStaffTasks(request, env, "/api/admin/tasks" + path.slice(TASKS.length));
  }
};
