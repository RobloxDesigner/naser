import { mkdir, readFile, writeFile } from "node:fs/promises";
import { footer as legalFooter, renderLegalPage, LEGAL_PATHS } from "./legal-content.mjs";

const root = new URL("./", import.meta.url);
const read = (name, encoding) => readFile(new URL(name, root), encoding);
const write = (name, contents) => writeFile(new URL(name, root), contents);
// Contact is Discord only, so no email address is needed to build. Just run: node build.mjs
// legal.config.json drives the footer and the legal pages (the owner today, the LLC once "formed" is true).
const legal = JSON.parse(await readFile(new URL("legal.config.json", root), "utf8"));
const swapFooter = (page, home) => {
  const has = /<footer class="wrap footer">/.test(page);
  const next = has ? page.replace(/<footer class="wrap footer">[\s\S]*?<\/footer>/, () => legalFooter(legal, { home }))
    : page.replace("</body>", () => legalFooter(legal, { home }) + "\n</body>");
  if (next === page) { console.error("Could not place the footer on a page."); process.exit(1); }
  return next;
};
const profitsHtml = await readFile(new URL("profits.html", root), "utf8");
// v25: member dashboard (from "New Website Design") and the profits script, kept out of the page for the CSP.
const [dashboardHtml, dashboardScript, profitsScript] = await Promise.all([
  readFile(new URL("dashboard.html", root), "utf8"), readFile(new URL("dashboard.js", root), "utf8"), readFile(new URL("profits.js", root), "utf8")
]);
const verifyHtml = swapFooter(await readFile(new URL("verify.html", root), "utf8"), false);
const [rawHtml, css, rawScript, image, rawWorker, rawProfileHtml, profileScript, rawGuideHtml, updatesScript, calculatorsScript] = await Promise.all([
  read("index.html", "utf8"), read("styles.css", "utf8"), read("site.js", "utf8"),
  read("hero.jpg"), read("worker.mjs", "utf8"), read("profile.html", "utf8"), read("profile.js", "utf8"), read("guide.html", "utf8"),
  read("updates.js", "utf8"), read("calculators.js", "utf8")
]);
const html = swapFooter(rawHtml, true), profileHtml = swapFooter(rawProfileHtml, false), guideHtml = swapFooter(rawGuideHtml, false);
// Live-site market quotes: one shared source inlined into both the browser script and the Worker.
const xProof = await read("naser-x-proof.png");
const mediaKit = await read("media-kit.pdf");
const marketQuotes = await read("market-quotes.js", "utf8");
const botCommands = await read("bot-commands.js", "utf8");
const staffHtml = await read("staff.html", "utf8");
const staffScript = await read("staff.js", "utf8");
const withQuotes = (source) => source.replace("/* MARKET_QUOTE_SOURCE */", () => marketQuotes);
const script = withQuotes(rawScript);
const azureHubSource = await read("azure-hub.mjs", "utf8");
if (!rawWorker.includes("/* AZURE_HUB_SOURCE */")) {
  console.error("worker.mjs is missing /* AZURE_HUB_SOURCE */.");
  process.exit(1);
}
const worker = withQuotes(rawWorker).replace("/* BOT_COMMANDS_SOURCE */", () => botCommands).replace("/* AZURE_HUB_SOURCE */", () => azureHubSource);
if (/mailto:|__CONTACT_EMAIL__/.test(verifyHtml + staffHtml + html + script + profileHtml + profileScript + guideHtml + updatesScript)) {
  console.error("Found an email link. Contact is Discord only: remove it before building.");
  process.exit(1);
}

// COBE globe (MIT, https://github.com/shuding/cobe, vendored in vendor/cobe.js). The package is an ES module, so its default
// export becomes a local `createGlobe` and the module is put in front of globe.js: one plain same-origin script like the others.
const cobeSource = await read("vendor/cobe.js", "utf8");
const cobeLocal = cobeSource.replace(/export\s*\{\s*(\w+)\s+as\s+default\s*\}\s*;?\s*$/, "const createGlobe = $1;");
if (cobeLocal === cobeSource) { console.error("vendor/cobe.js should end with `export{X as default}`. Update build.mjs for the new COBE format."); process.exit(1); }
const globeScript = `(() => {\n${cobeLocal}\n${await read("globe.js", "utf8")}\n})();\n`;

// Cache-busting: each page links its CSS/JS with a short content hash (?v=…), so after a publish
// browsers fetch the new files at once instead of mixing new pages with a cached old stylesheet.
const { createHash } = await import("node:crypto");
const stamp = (text) => createHash("sha256").update(text).digest("hex").slice(0, 10);
const [azureCss, azureJs, azureHubPage, azureSubmitPage, azureFeaturedPage, azureResultsPage] = await Promise.all([
  read("azure-hub.css", "utf8"), read("azure-hub.js", "utf8"),
  read("azure-hub.html", "utf8"), read("azure-hub-submit.html", "utf8"), read("azure-hub-featured.html", "utf8"),
  read("azure-hub-results.html", "utf8")
]);
const azurePublic = azureHubPage + azureSubmitPage + azureFeaturedPage + azureResultsPage + azureJs + azureCss + azureHubSource;
if (/gmail\.com|rosexdev1|devnaser61|api\.stripe\.com|squareup\.com|checkout\.stripe\.com/i.test(azurePublic)) {
  console.error("Azure Hub must not include a personal Gmail address or a live payment API.");
  process.exit(1);
}
// V30.5: report page, app support (manifest, icons, offline helper) and the favicon on every page.
const [reportHtml, reportScript, deleteHtml, deleteScript, manifest, swScript, faviconSvg, supportHtmlRaw] = await Promise.all([
  read("report.html", "utf8"), read("report.js", "utf8"), read("delete-account.html", "utf8"), read("delete-account.js", "utf8"), read("manifest.webmanifest", "utf8"), read("sw.js", "utf8"), read("favicon.svg", "utf8"),
  read("support.html", "utf8")
]);
const supportHtml = swapFooter(supportHtmlRaw, false);
const ICONS = ["favicon-48.png", "apple-touch-icon.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png"];
const iconFiles = await Promise.all(ICONS.map((name) => read(`icons/${name}`)));
const APP_HEAD = '\n  <link rel="icon" href="/favicon-48.png" sizes="48x48" type="image/png">\n  <link rel="icon" href="/favicon.svg" type="image/svg+xml">' +
  '\n  <link rel="apple-touch-icon" href="/apple-touch-icon.png">\n  <link rel="manifest" href="/manifest.webmanifest">' +
  '\n  <meta name="apple-mobile-web-app-title" content="NASER">\n  <meta name="mobile-web-app-capable" content="yes">';
const withAppHead = (page) => page.includes('rel="manifest"') ? page : page.replace("</title>", () => "</title>" + APP_HEAD);
const versioned = (page) => withAppHead(page)
  .replace(/(src=")(\/?)report\.js"/g, `$1/report.js?v=${stamp(reportScript)}"`)
  .replace(/(src=")(\/?)delete-account\.js"/g, `$1/delete-account.js?v=${stamp(deleteScript)}"`)
  .replace(/(href=")(\/?)styles\.css"/g, `$1/styles.css?v=${stamp(css)}"`)
  .replace(/(src=")(\/?)site\.js"/g, `$1/site.js?v=${stamp(script)}"`)
  .replace(/(src=")(\/?)profile\.js"/g, `$1/profile.js?v=${stamp(profileScript)}"`)
  .replace(/(src=")(\/?)updates\.js"/g, `$1/updates.js?v=${stamp(updatesScript)}"`)
  .replace(/(src=")(\/?)calculators\.js"/g, `$1/calculators.js?v=${stamp(calculatorsScript)}"`)
  .replace(/(src=")(\/?)globe\.js"/g, `$1/globe.js?v=${stamp(globeScript)}"`)
  .replace(/(src=")(\/?)dashboard\.js"/g, `$1/dashboard.js?v=${stamp(dashboardScript)}"`)
  .replace(/(src=")(\/?)profits\.js"/g, `$1/profits.js?v=${stamp(profitsScript)}"`)
  .replace(/(href=")(\/?)azure-hub\.css"/g, `$1/azure-hub.css?v=${stamp(azureCss)}"`)
  .replace(/(src=")(\/?)azure-hub\.js"/g, `$1/azure-hub.js?v=${stamp(azureJs)}"`);

await mkdir(new URL("dist/server/", root), { recursive: true });
// A short id of this build, so a page cached at the edge by an older deploy is never served after a new one.
const adPlannerHtml = await readFile(new URL("ad-planner.html", root), "utf8");
const buildId = stamp(adPlannerHtml + html + guideHtml + profileHtml + supportHtml + azureHubPage + azureSubmitPage + azureFeaturedPage + azureResultsPage + script + worker + JSON.stringify(legal));
const legalEntries = LEGAL_PATHS.map((p) => `  "${p}": { type: "text/html; charset=utf-8", body: ${JSON.stringify(withAppHead(renderLegalPage(p, legal)))} },`).join("\n");
// RFC 9116 contact file (Cloudflare's security scan asks for one). The Expires date must be refreshed once a year.
const securityTxt = `Contact: mailto:${legal.supportEmail}\nContact: https://www.naser.trade/u/naser\nExpires: 2027-12-01T00:00:00.000Z\nPreferred-Languages: en\nCanonical: https://www.naser.trade/.well-known/security.txt\n`;
// Placeholders until Play App Signing / Apple Team credentials are pasted (see store/PUBLISH-CHECKLIST.md).
const assetLinks = JSON.stringify([{
  relation: ["delegate_permission/common.handle_all_urls"],
  target: { namespace: "android_app", package_name: "trade.naser.hq",
    sha256_cert_fingerprints: ["REPLACE_WITH_PLAY_APP_SIGNING_SHA256"] }
}], null, 2);
const appleAppSite = JSON.stringify({
  applinks: { apps: [], details: [{ appID: "TEAMID.trade.naser.hq", paths: ["*", "/"] }] },
  webcredentials: { apps: ["TEAMID.trade.naser.hq"] }
}, null, 2);
await write("dist/server/index.js", worker.replace('const BUILD_ID = "dev";', () => `const BUILD_ID = "${buildId}";`).replace(
  'import pages from "./assets.mjs";',
  () => `const pages = {
${legalEntries}
  "/.well-known/security.txt": { type: "text/plain; charset=utf-8", body: ${JSON.stringify(securityTxt)} },
  "/.well-known/assetlinks.json": { type: "application/json; charset=utf-8", body: ${JSON.stringify(assetLinks)} },
  "/.well-known/apple-app-site-association": { type: "application/json; charset=utf-8", body: ${JSON.stringify(appleAppSite)} },
  "/security.txt": { type: "text/plain; charset=utf-8", body: ${JSON.stringify(securityTxt)} },
  "/home": { type: "text/html; charset=utf-8", body: ${JSON.stringify(versioned(html))} },
  "/profile.html": { type: "text/html; charset=utf-8", body: ${JSON.stringify(versioned(profileHtml))} },
  "/profits": { type: "text/html; charset=utf-8", body: ${JSON.stringify(versioned(profitsHtml))} },
  "/dashboard": { type: "text/html; charset=utf-8", body: ${JSON.stringify(versioned(dashboardHtml))} },
  "/ads": { type: "text/html; charset=utf-8", body: ${JSON.stringify(adPlannerHtml)} },
  "/guide": { type: "text/html; charset=utf-8", body: ${JSON.stringify(versioned(guideHtml))} },
  "/verify": { type: "text/html; charset=utf-8", body: ${JSON.stringify(versioned(verifyHtml))} },
  "/staff": { type: "text/html; charset=utf-8", body: ${JSON.stringify(withAppHead(staffHtml))} },
  "/report": { type: "text/html; charset=utf-8", body: ${JSON.stringify(versioned(reportHtml))} },
  "/delete-account": { type: "text/html; charset=utf-8", body: ${JSON.stringify(versioned(deleteHtml))} },
  "/support": { type: "text/html; charset=utf-8", body: ${JSON.stringify(versioned(supportHtml))} },
  "/azure-hub": { type: "text/html; charset=utf-8", body: ${JSON.stringify(versioned(azureHubPage))} },
  "/azure-hub/submit": { type: "text/html; charset=utf-8", body: ${JSON.stringify(versioned(azureSubmitPage))} },
  "/azure-hub/results": { type: "text/html; charset=utf-8", body: ${JSON.stringify(versioned(azureResultsPage))} },
  "/azure-hub/featured": { type: "text/html; charset=utf-8", body: ${JSON.stringify(versioned(azureFeaturedPage))} }
};`
));

// Static files are served by Workers Assets (binding ASSETS, directory dist/public): Cloudflare answers them
// from its edge without running the Worker. Only the HTML pages (CSP headers, profile cards) and /api stay in code.
const ROBOTS = "User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /profits\nDisallow: /dashboard\nDisallow: /report\nSitemap: https://www.naser.trade/sitemap.xml\n";
const SITEMAP = '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://www.naser.trade/</loc></url><url><loc>https://www.naser.trade/azure-hub/submit</loc></url><url><loc>https://www.naser.trade/azure-hub/results</loc></url><url><loc>https://www.naser.trade/azure-hub/featured</loc></url><url><loc>https://www.naser.trade/u/naser</loc></url><url><loc>https://www.naser.trade/delete-account</loc></url><url><loc>https://www.naser.trade/support</loc></url>' + LEGAL_PATHS.map((p) => `<url><loc>https://www.naser.trade${p}</loc></url>`).join("") + '</urlset>';
await mkdir(new URL("dist/public/", root), { recursive: true });
const asset = (name, contents) => writeFile(new URL(`dist/public/${name}`, root), contents);
await Promise.all([
  asset("styles.css", css), asset("site.js", script), asset("profile.js", profileScript), asset("updates.js", updatesScript), asset("calculators.js", calculatorsScript), asset("globe.js", globeScript),
  asset("azure-hub.css", azureCss), asset("azure-hub.js", azureJs),
  asset("ad-planner.js", await readFile(new URL("ad-planner.js", root))), asset("robots.txt", ROBOTS), asset("sitemap.xml", SITEMAP), asset("naser-x-proof.png", xProof), asset("media-kit.pdf", mediaKit), asset("hero.jpg", image), asset("staff.js", staffScript), asset("dashboard.js", dashboardScript), asset("profits.js", profitsScript),
  asset("report.js", reportScript), asset("delete-account.js", deleteScript), asset("manifest.webmanifest", manifest), asset("sw.js", swScript), asset("favicon.svg", faviconSvg),
  ...ICONS.map((name, i) => asset(name, iconFiles[i])),
  // CSS and JS are linked with a content hash (?v=…), so a long immutable cache is safe; images get a day.
  asset("_headers", [
    "/*", "  X-Content-Type-Options: nosniff",
    "/styles.css", "  Cache-Control: public, max-age=31536000, immutable",
    "/site.js", "  Cache-Control: public, max-age=31536000, immutable",
    "/profile.js", "  Cache-Control: public, max-age=31536000, immutable",
    "/updates.js", "  Cache-Control: public, max-age=31536000, immutable",
    "/calculators.js", "  Cache-Control: public, max-age=31536000, immutable",
    "/globe.js", "  Cache-Control: public, max-age=31536000, immutable",
    "/dashboard.js", "  Cache-Control: public, max-age=31536000, immutable",
    "/profits.js", "  Cache-Control: public, max-age=31536000, immutable",
    "/azure-hub.css", "  Cache-Control: public, max-age=31536000, immutable",
    "/azure-hub.js", "  Cache-Control: public, max-age=31536000, immutable",
    "/report.js", "  Cache-Control: public, max-age=31536000, immutable",
    "/delete-account.js", "  Cache-Control: public, max-age=31536000, immutable",
    // The offline helper and manifest must update promptly; icons can be cached for a day.
    "/sw.js", "  Cache-Control: no-cache", "/manifest.webmanifest", "  Cache-Control: public, max-age=3600", "  Content-Type: application/manifest+json",
    ...ICONS.flatMap((name) => [`/${name}`, "  Cache-Control: public, max-age=86400"]),
    "/favicon.svg", "  Cache-Control: public, max-age=86400", "  Content-Type: image/svg+xml",
    "/hero.jpg", "  Cache-Control: public, max-age=86400",
    "/naser-x-proof.png", "  Cache-Control: public, max-age=86400",
    "/media-kit.pdf", "  Cache-Control: public, max-age=3600",
    "/robots.txt", "  Cache-Control: public, max-age=3600",
    "/sitemap.xml", "  Cache-Control: public, max-age=3600", ""
  ].join("\n"))
]);

const preview = html
  .replace('<link rel="stylesheet" href="styles.css">', () => `<style>\n${css.replace('url("hero.jpg")', `url("data:image/jpeg;base64,${image.toString("base64")}")`)}\n</style>`)
  .replace('<script src="site.js" defer></script>', "")
  .replace('<script src="updates.js" defer></script>', "")
  .replace('<script src="calculators.js" defer></script>', "")
  .replace('<script src="globe.js" defer></script>', "")
  .replace("</body>", () => `<script>\n${script}\n</script>\n<script>\n${updatesScript}\n</script>\n<script>\n${calculatorsScript}\n</script>\n<script>\n${globeScript}\n</script>\n</body>`);
await write("preview.html", preview);
