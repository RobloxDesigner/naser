// Fail closed for connected Workers Builds. Local builds remain available for test and review.
import { pathToFileURL } from "node:url";
import { checkBuildFiles } from "./secret-guard.mjs";
const expected = {root:"naser-trade",hub:"naser-hub",hq:"naser-hub"};
export function deployBlocked(site,env) {
 if (!expected[site]) return "Stopped: unknown site.";
 if (!env.WORKERS_CI) return "";
 if (env.WORKERS_CI_BRANCH !== "main") return "Stopped: Git-connected deployment is only allowed from main.";
 if (env.DEPLOY_SITE !== site || env.WRANGLER_CI_OVERRIDE_NAME !== expected[site])
   return "Stopped: deployment site or target Worker does not match reviewed configuration.";
 return "";
}
export function stopIfBlocked(site,env=process.env) {
 const reason = deployBlocked(site,env);
 if (reason) {console.error(reason); process.exit(1);}
 try {checkBuildFiles(site);} catch(e) { console.error(e.message); process.exit(1); }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) stopIfBlocked(process.argv[2]);
