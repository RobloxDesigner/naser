// This repository holds three sites: the root folder, hub/ and hq/. Cloudflare builds connected to it can
// publish the wrong one over naser.trade when main changes. Cloudflare sets WORKERS_CI in its builds, and
// those builds stop here unless the build variable DEPLOY_SITE names the site being built.
// Builds on your own computer and in GitHub Actions are not affected.
import { pathToFileURL } from "node:url";

export function deployBlocked(site, env) {
  if (!env.WORKERS_CI || env.DEPLOY_SITE === site) return "";
  return `Stopped: this build would publish the "${site}" site to ${env.WRANGLER_CI_OVERRIDE_NAME || "a Cloudflare Worker"}. `
    + `If that is what you want, set the build variable DEPLOY_SITE to "${site}". See the README first.`;
}

export function stopIfBlocked(site, env = process.env) {
  const reason = deployBlocked(site, env);
  if (!reason) return;
  console.error(reason);
  process.exit(1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) stopIfBlocked(process.argv[2]);
