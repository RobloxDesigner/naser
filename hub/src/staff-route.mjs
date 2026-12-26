// The bound hub owns authentication, rate limiting and revocation. The staff
// Worker has no owner secret and never creates a session of its own.
import { staffPage, staffAsset } from "./staff-page.mjs";
import { refreshStaffInbox } from "./staff-sync.mjs";
import { handleStaffTasks } from "./staff-tasks.mjs";

import {team} from "./team.mjs";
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
function privateJSON(result) {
  return /^application\/json(?:;|$)/i.test(result.headers.get("content-type") || "") &&
    /\bno-store\b/i.test(result.headers.get("cache-control") || "");
}

async function checkOwner(hub, cookie) {
  const result = await hub.fetch(new Request(ORIGIN + "/api/directory/admin", {
    method: "HEAD", redirect: "manual", headers: cookie ? { cookie } : {}
  }));
  await result.body?.cancel();
  if (!privateJSON(result) || !/\bnoindex\b/i.test(result.headers.get("x-robots-tag") || "")) {
    throw new Error("Unexpected owner check response");
  }
  return result.status;
}

const OWNER = /^naser_owner_session=v1\.\d{13}\.[A-Za-z0-9_-]{43}$/;

function ownerCookie(request) {
  const cookies = (request.headers.get("cookie") || "").split(";").map(c => c.trim())
    .filter(c => c.startsWith("naser_owner_session="));
  return cookies.length === 1 && OWNER.test(cookies[0]) ? cookies[0] : "";
}

async function signedIn(request, hub) {
  const cookie = ownerCookie(request);
  if (!cookie) return false;
  const status = await checkOwner(hub, cookie);
  if (status === 401) return false;
  if (status !== 200 || await checkOwner(hub) !== 401) throw new Error("Owner check unavailable");
  return true;
}

// The public site can move independently of the owner service. Never use
// public fetch, user-controlled URLs or redirects for these two operations.
async function sessionAction(request, hub, login) {
  if (request.method !== "POST") return error(405, "Method not allowed.");
  if (request.headers.get("origin") !== ORIGIN) return error(403, "Use the Staff Hub to sign in or out.");
  const unavailable = () => error(503, login
    ? "Owner sign-in is temporarily unavailable. Please try again later."
    : "Sign-out did not finish. Please try again.");
  try {
    const headers = new Headers({ Origin: ORIGIN });
    let body;
    if (login) {
      if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
        return error(415, "Send sign-in details as JSON.");
      }
      if (!request.body) return error(400, "Enter the owner password.");
      if (await checkOwner(hub) !== 401) return unavailable();
      headers.set("content-type", "application/json");
      const ip = request.headers.get("cf-connecting-ip");
      if (ip) headers.set("cf-connecting-ip", ip);
      // Bound even chunked requests to the hub's 8 KiB limit. No parsing,
      // logging or storage of the password in this Worker.
      const bytes = new Uint8Array(8192);
      let used = 0;
      const reader = request.body.getReader();
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        if (used + value.byteLength > bytes.length) {
          await reader.cancel();
          return error(413, "Sign-in request is too large.");
        }
        bytes.set(value, used);
        used += value.byteLength;
      }
      body = bytes.subarray(0, used);
    } else {
      const cookie = ownerCookie(request);
      if (!cookie) return error(401, "Sign in required.");
      headers.set("cookie", cookie);
    }
    const endpoint = login ? "/api/admin/login" : "/api/admin/logout";
    const response = await hub.fetch(new Request(ORIGIN + endpoint, {
      method: "POST", headers, body, redirect: "manual"
    }));
    await response.body?.cancel();
    if (!privateJSON(response)) return unavailable();
    if (login && response.status === 400) return error(400, "Enter the owner password.");
    if (login && response.status === 401) return error(401, "That password did not match.");
    if (login && response.status === 429) {
      const limited = error(429, "Too many sign-in attempts. Try again later.");
      const retry = response.headers.get("retry-after");
      if (/^\d+$/.test(retry)) limited.headers.set("retry-after", retry);
      return limited;
    }
    if (response.status !== 200) return unavailable();
    // Accept only the hub's secure, host-only owner cookie or its deletion.
    const raw = response.headers.get("set-cookie") || "";
    const cookie = raw.split(";")[0];
    if (login ? !OWNER.test(cookie) : cookie !== "naser_owner_session=") return unavailable();
    const flags = "; Path=/; HttpOnly; SameSite=Strict; Max-Age=" + (login ? 43200 : 0) + "; Secure";
    if (raw !== cookie + flags || (login && await checkOwner(hub, cookie) !== 200)) return unavailable();
    return Response.json({ ok: true }, { headers: { ...PRIVATE, "set-cookie": raw } });
  } catch {
    return unavailable();
  }
}

export default {
  async scheduled(controller, env) {
    await refreshStaffInbox(env, controller.scheduledTime);
  },

  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    const page = path === BASE || path === BASE + "/";
    const asset = path === BASE + "/staff-hub.js" || path === BASE + "/staff-hub.css";
    const tasks = path === TASKS || path.startsWith(TASKS + "/");
    if (url.origin !== ORIGIN) return error(404, "Not found.");
    if (path === BASE + "/login" || path === BASE + "/logout") {
      return sessionAction(request, env.HUB, path === BASE + "/login");
    }
    const community = path === BASE + "/team" || path.startsWith(BASE + "/team/");
    if (!(page || asset || tasks || community)) return error(404, "Not found.");
    if (!tasks && !community && !["GET", "HEAD"].includes(request.method)) return error(405, "Method not allowed.");
    if (asset) return staffAsset(request, path);

    let authenticated;
    try {
      authenticated = await signedIn(request, env.HUB);
    } catch {
      return error(503, "Owner verification is temporarily unavailable. Please try again.");
    }
    if (community) return team(request,env.DB,authenticated);
    if (page) return staffPage(request, authenticated, true);
    if (!authenticated) return error(401, "Sign in required.");
    return handleStaffTasks(request, env, "/api/admin/tasks" + path.slice(TASKS.length));
  }
};
