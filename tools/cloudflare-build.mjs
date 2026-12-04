// Build step for the committed wrangler.toml. Workers Builds runs
// `npx wrangler preview`, which runs this before upload.
// `wrangler deploy` of this same file is refused: it still has placeholder ids
// and must not replace the production Worker. Production uses deploy-v5.ps1
// and gitignored wrangler.local.toml, which does not call this script.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

function cmdline(pid) {
  try { return readFileSync(`/proc/${pid}/cmdline`, "utf8").replaceAll("\0", " "); }
  catch { return ""; }
}
function parentPid(pid) {
  try {
    const status = readFileSync(`/proc/${pid}/status`, "utf8");
    const match = status.match(/^PPid:\s+(\d+)/m);
    return match ? Number(match[1]) : 1;
  } catch { return 1; }
}
// Wrangler 4 sets WRANGLER_COMMAND=deploy for `wrangler preview` as well as
// `wrangler deploy` (preview builds the Worker with the deploy entry path).
// The process tree is what distinguishes them.
function invokedAsPreview() {
  const seen = new Set();
  let pid = process.ppid;
  for (let i = 0; i < 12 && pid > 1 && !seen.has(pid); i++) {
    seen.add(pid);
    const line = cmdline(pid);
    if (/wrangler/i.test(line) && /\bpreview\b/.test(line)) return true;
    pid = parentPid(pid);
  }
  return false;
}

if (process.env.WRANGLER_COMMAND === "deploy" && !invokedAsPreview()) {
  console.error("Refusing to deploy the committed wrangler.toml.");
  console.error("That file is the Workers Builds preview config and still has placeholder ids.");
  console.error("Production deploys run deploy-v5.ps1, which publishes gitignored wrangler.local.toml.");
  process.exit(1);
}

const build = spawnSync(process.execPath, ["build.mjs"], { stdio: "inherit" });
process.exit(build.status === null ? 1 : build.status);
