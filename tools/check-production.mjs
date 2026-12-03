// Public GET checks only. No login or payments. Normal profile view counters may increment.
const hosts = new Set(["naser.trade", "www.naser.trade"]);
const allowed = (url) => url.protocol === "https:" && hosts.has(url.hostname) && !url.username && !url.password && !url.port;
async function get(url, accept) {
  for (let hops = 0; hops < 6; hops++) {
    if (!allowed(url)) throw new Error("Redirect left the approved NASER domains");
    const res = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(15000), headers: { Accept: accept, "Cache-Control": "no-cache" } });
    if ([301, 302, 303, 307, 308].includes(res.status)) {
      const location = res.headers.get("location");
      await res.body?.cancel();
      if (!location) throw new Error("Redirect missing Location");
      url = new URL(location, url);
      continue;
    }
    if (res.status !== 200) { await res.body?.cancel(); throw new Error("HTTP " + res.status + " at " + url.pathname); }
    return { res, url };
  }
  throw new Error("Redirect loop or excessive redirects");
}
let failures = 0;
for (const host of hosts) {
  for (const path of ["/", "/u/naser", "/api/profiles/naser"]) {
    const label = "https://" + host + path;
    try {
      const { res, url } = await get(new URL(label), path.startsWith("/api/") ? "application/json" : "text/html");
      if (url.pathname !== path) throw new Error("Redirect changed the requested path");
      const type = res.headers.get("content-type") || "";
      if (path.startsWith("/api/")) {
        if (!type.includes("application/json")) throw new Error("Expected profile JSON");
        const profile = await res.json();
        if (profile.handle !== "naser") throw new Error("Expected the public NASER profile");
      } else {
        if (!type.includes("text/html")) throw new Error("Expected HTML");
        const html = await res.text();
        const script = html.match(/<script\b[^>]*\bsrc="([^"]*\/profile\.js(?:\?[^"]*)?)"/i)?.[1];
        if (!html.includes('id="profile-loading"') || !script) throw new Error("Profile shell or script missing");
        const asset = await get(new URL(script, url), "application/javascript, text/javascript");
        if (!/javascript|ecmascript/i.test(asset.res.headers.get("content-type") || "")) throw new Error("Profile script has incorrect content type");
        await asset.res.body?.cancel();
      }
      console.log("OK " + label);
    } catch (error) {
      failures++;
      console.error("FAIL " + label + ": " + (error.cause?.code || error.message));
    }
  }
}
if (failures) process.exitCode = 1;
