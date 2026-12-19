import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL("..", import.meta.url)));
const publicDir = join(root, "dist", "public");
const worker = (await import(join(root, "dist", "server", "index.js"))).default;
const port = Number(process.env.PORT || 8787);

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

createServer(async (req, res) => {
  const host = req.headers.host || `127.0.0.1:${port}`;
  const request = new Request(`http://${host}${req.url}`, {
    method: req.method,
    headers: req.headers,
  });
  const response = await worker.fetch(request, env);
  res.writeHead(response.status, Object.fromEntries(response.headers));
  if (req.method === "HEAD") {
    res.end();
    return;
  }
  res.end(Buffer.from(await response.arrayBuffer()));
}).listen(port, "127.0.0.1", () => {
  console.log(`naser.trade studio preview: http://127.0.0.1:${port}`);
});
