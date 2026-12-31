import { execFileSync } from "node:child_process";
import { lstatSync, readdirSync, readFileSync } from "node:fs";
import { join, basename, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const pathPattern = /^(?:\.env(?:\..+)?|\.dev\.vars(?:\..+)?|wrangler(?:\..+)?\.local\.toml|credentials\.json|service-account\.json|id_(?:rsa|ecdsa|ed25519)|.+\.(?:pem|key|p12|pfx|jks|kdbx))$/i;
const examples = new Set([".env.example", ".dev.vars.example"]);
const providerPatterns = [
 /-----BEGIN (?:RSA |EC |OPENSSH |ENCRYPTED )?PRIVATE KEY-----/,
 /\b(?:EAAA[\w-]{28,}|sq0(?:atp|csp|ats)-[\w-]{16,}|gh[psour]_[\w-]{25,}|github_pat_[\w-]{26,}|sk-(?:proj-)?[\w-]{28,}|sk_live_[\w-]{20,}|xox[baprs]-[\w-]{10,}|AKIA[A-Z0-9]{16})\b/,
 /discord(?:app)?\.com\/api\/webhooks\/\d{15,}\/[\w-]{28,}/,
 /\b(?:postgres(?:ql)?|mysql):\/\/[^/\s]+:[^/@\s]+@/,
];
const sensitiveAssignment = /\b([A-Z_][A-Z_0-9]*(?:SECRET(?:_KEY)?|TOKEN|API_TOKEN|ACCESS_TOKEN|PRIVATE_KEY|API_KEY|PASSWORD|WEBHOOK_KEY|SIGNING_KEY|BOT_TOKEN))["']?\s*[:=]\s*["'`]([^"'`\r\n]+)["'`]/g;
export function inspectSecretFile(path, bytes, { publicAsset = false } = {}) {
 const reasons = [];
 const normalized = path.replace(/\\/g,"/");
 const name = basename(normalized);
 if (/(?:^|\/)(?:\.naser-public-credit-review|launch-artifacts|\.chrome-preview[^/]*)(?:\/|$)/i.test(normalized) || /^(?:Cookies(?:-journal)?|Login Data(?:-journal)?|Account Web Data(?:-journal)?|Local State|Network Persistent State)$/i.test(name)) reasons.push("private browser or review artifact");
 if (pathPattern.test(name) && (publicAsset || !examples.has(name))) reasons.push("private credential filename");
 // High-confidence signatures only. Public verification/site keys and publishable identifiers are not private credentials.
 const content = bytes.toString("utf8");
 if (providerPatterns.some(re => re.test(content))) reasons.push("private credential pattern");
 if (publicAsset && !bytes.includes(0)) {
   for (const [, key, value] of content.matchAll(sensitiveAssignment)) {
     if (/^(?:YOUR_|REPLACE_|EXAMPLE_)/i.test(value) || /[<>]/.test(value)) continue;
     if (key.includes("PUBLIC") || key.includes("PUBLISHABLE") || key.endsWith("SITE_KEY")) continue;
     reasons.push("sensitive assignment in public asset"); break;
   }
 }
 return reasons;
}
function walk(path) {
 const out = [];
 const stat = lstatSync(path);
 if (stat.isSymbolicLink()) throw Error("Symlink in protected build tree: " + relative(root,path));
 if (!stat.isDirectory()) return [path];
 for (const name of readdirSync(path)) out.push(...walk(join(path,name)));
 return out;
}
export function checkBuildFiles(site) {
 const paths = {root:["src","public","config/monetization.json"],hub:["hub/src"],hq:["hq/src","hq/public"]}[site];
 if (!paths) throw Error("Unknown build site");
 let errors=[];
 for (const folder of paths) {
   for (const p of walk(join(root,folder))) {
     const isPublic = folder === "public" || folder === "hq/public" || folder === "config/monetization.json";
     for (const issue of inspectSecretFile(relative(root,p), readFileSync(p), {publicAsset:isPublic})) errors.push(relative(root,p)+": "+issue);
   }
 }
 if(errors.length) throw Error(errors.join("\n"));
}
export function checkTrackedFiles() {
 // git ls-files enumerates the index; inspect actual checked out content, including force-added ignored filenames.
 const files = execFileSync("git", ["ls-files", "-z"],{cwd:root, maxBuffer:16*1024*1024}).toString().split("\0").filter(Boolean);
 let errors=[];
 for (const p of files) {
   if (lstatSync(join(root,p)).isSymbolicLink()) {errors.push(p+": tracked symlink"); continue;}
   for (const issue of inspectSecretFile(p,readFileSync(join(root,p)),{publicAsset:/^(?:public|hq\/public)\//.test(p)||p==="config/monetization.json"})) errors.push(p+": "+issue);
 }
 if (errors.length) throw Error(errors.join("\n"));
}
if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
 try { checkTrackedFiles(); for(const site of ["root","hub","hq"]) checkBuildFiles(site); console.log("Credential hygiene checks passed"); }
 catch (e) { console.error(e.message); process.exitCode=1; }
}
