import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const root = join(fileURLToPath(new URL("..", import.meta.url)));
export const publicDir = join(root, "dist", "public");
export const TEST_ADMIN_PASSWORD = "test-owner-password";

export function createKvMock(initial = {}) {
  const store = new Map(Object.entries(initial));
  return {
    store,
    async get(key, type) {
      if (!store.has(key)) return null;
      const value = store.get(key);
      if (type === "json") {
        try {
          return JSON.parse(value);
        } catch {
          return null;
        }
      }
      return value;
    },
    async put(key, value) {
      store.set(key, typeof value === "string" ? value : JSON.stringify(value));
    },
    async delete(key) {
      store.delete(key);
    },
    async list({ prefix = "", cursor } = {}) {
      const keys = [...store.keys()]
        .filter((name) => name.startsWith(prefix))
        .sort()
        .map((name) => ({ name }));
      return { keys, list_complete: true, cursor: cursor || undefined };
    },
  };
}

import { createMemoryDirectoryStore } from "../src/directory-store.js";

export function assetEnv(overrides = {}) {
  return {
    SITE_ORIGIN: "https://naser.trade",
    ADMIN_PASSWORD: TEST_ADMIN_PASSWORD,
    QUOTE_REQUESTS: createKvMock(),
    DIRECTORY_STORE: createMemoryDirectoryStore(),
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
            headers: {},
          });
        } catch {
          return new Response("Not Found", { status: 404 });
        }
      },
    },
    ...overrides,
  };
}

export async function loadWorker() {
  return (await import(pathToFileURL(join(root, "dist", "server", "index.js")).href + `?t=${Date.now()}`)).default;
}
