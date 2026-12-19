import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const root = join(fileURLToPath(new URL("..", import.meta.url)));
export const publicDir = join(root, "dist", "public");

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".png": "image/png",
};

export function assetEnv() {
  return {
    SITE_ORIGIN: "https://naser.trade",
    ASSETS: {
      async fetch(request) {
        const url = new URL(request.url);
        const relative = decodeURIComponent(url.pathname).replace(/^\/+/, "");
        const filePath = join(publicDir, relative);
        if (!filePath.startsWith(publicDir)) return new Response("Not Found", { status: 404 });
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
}

export async function loadWorker() {
  return (await import(join(root, "dist", "server", "index.js") + `?t=${Date.now()}`)).default;
}
