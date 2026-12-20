import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createKvMock } from "../tests/helpers.mjs";
import { createMemoryDirectoryStore } from "../src/directory-store.js";

const root = join(fileURLToPath(new URL("..", import.meta.url)));
const publicDir = join(root, "dist", "public");
const worker = (await import(join(root, "dist", "server", "index.js"))).default;
const port = Number(process.env.PORT || 8787);
const localPassword = process.env.ADMIN_PASSWORD || "local-owner-preview";

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
};

const env = {
  SITE_ORIGIN: "http://127.0.0.1:" + port,
  ADMIN_PASSWORD: localPassword,
  SESSION_SECRET: process.env.SESSION_SECRET || "",
  QUOTE_REQUESTS: createKvMock(),
  DIRECTORY_STORE: createMemoryDirectoryStore(),
  GOOGLE_PLACES_API_KEY: process.env.GOOGLE_PLACES_API_KEY || "",
  ASSETS: {
    async fetch(request) {
      const url = new URL(request.url);
      const relative = decodeURIComponent(url.pathname).replace(/^\/+/, "");
      const filePath = join(publicDir, relative);
      if (!filePath.startsWith(publicDir)) {
        return new Response("Not Found", { status: 404 });
      }
      try {
        const body = await readFile(filePath);
        return new Response(body, {
          status: 200,
          headers: { "Content-Type": TYPES[extname(filePath)] || "application/octet-stream" },
        });
      } catch {
        return new Response("Not Found", { status: 404 });
      }
    },
  },
};

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return Buffer.concat(chunks);
}

createServer(async (req, res) => {
  const host = req.headers.host || `127.0.0.1:${port}`;
  const method = req.method || "GET";
  const body = method === "GET" || method === "HEAD" ? undefined : await readBody(req);
  const request = new Request(`http://${host}${req.url}`, {
    method,
    headers: req.headers,
    body,
  });
  const response = await worker.fetch(request, env);
  const headers = {};
  response.headers.forEach((value, key) => {
    if (key.toLowerCase() === "set-cookie") return;
    headers[key] = value;
  });
  const cookies = typeof response.headers.getSetCookie === "function" ? response.headers.getSetCookie() : [];
  res.writeHead(response.status, cookies.length ? { ...headers, "Set-Cookie": cookies } : headers);
  if (req.method === "HEAD") {
    res.end();
    return;
  }
  res.end(Buffer.from(await response.arrayBuffer()));
}).listen(port, "127.0.0.1", () => {
  console.log(`naser.trade studio preview: http://127.0.0.1:${port}`);
  console.log(`owner requests: http://127.0.0.1:${port}/admin/requests`);
});
