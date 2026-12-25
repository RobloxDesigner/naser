// Served as /js/consent.js. Metricool loads on the home page only after the visitor chooses Allow.
export const CONSENT_JS = String.raw`(() => {
  const KEY = "naserCookieChoice";
  const TRACKER = "https://tracker.metricool.com/resources/be.js";
  const HASH = "5567b869320a0c53a9cfb0f7661d5766";
  let banner = null;
  let loaded = false;

  function choice() {
    try { return localStorage.getItem(KEY) || ""; } catch { return ""; }
  }
  function remember(value) {
    try { localStorage.setItem(KEY, value); } catch { /* Asked again next time. */ }
  }
  function loadTracker() {
    if (loaded || location.pathname !== "/") return;
    loaded = true;
    const script = document.createElement("script");
    script.src = TRACKER;
    script.onload = () => window.beTracker && window.beTracker.t({ hash: HASH });
    document.head.append(script);
  }
  function button(label, onClick) {
    const node = document.createElement("button");
    node.type = "button";
    node.textContent = label;
    node.style.cssText = "flex:1 1 130px;min-height:44px;padding:10px 18px;border:1px solid #d8f36b;border-radius:99px;background:#0b0d0f;color:#eef3f1;font:600 1rem system-ui,sans-serif;cursor:pointer";
    node.addEventListener("click", onClick);
    return node;
  }
  function close() {
    if (banner) banner.remove();
    banner = null;
  }
  function decide(value) {
    const wasLoaded = loaded;
    remember(value);
    close();
    if (value === "allow") loadTracker();
    else if (wasLoaded) location.reload();
  }
  function ask(focus) {
    close();
    banner = document.createElement("section");
    banner.id = "cookie-choice";
    banner.setAttribute("aria-label", "Cookie choice");
    banner.style.cssText = "position:fixed;z-index:1000;left:16px;right:16px;bottom:16px;max-width:560px;margin:0 auto;padding:20px;border:1px solid #263036;border-radius:16px;background:#111518;color:#eef3f1;font:1rem/1.5 system-ui,sans-serif;box-shadow:0 12px 40px rgba(0,0,0,.5)";
    const text = document.createElement("p");
    text.style.cssText = "margin:0 0 14px";
    text.append("Can we count your visit? Metricool would do this and may use cookies. The site works the same either way. ");
    const link = document.createElement("a");
    link.href = "/privacy";
    link.textContent = "Privacy";
    link.style.color = "#d8f36b";
    text.append(link);
    const row = document.createElement("div");
    row.style.cssText = "display:flex;flex-wrap:wrap;gap:10px";
    const decline = button("Decline", () => decide("decline"));
    row.append(decline, button("Allow", () => decide("allow")));
    banner.append(text, row);
    document.body.append(banner);
    if (focus) decline.focus();
  }

  const saved = choice();
  if (saved === "allow") loadTracker();
  else if (!saved && location.pathname === "/" && !navigator.globalPrivacyControl) ask(false);

  if (location.pathname === "/") {
    const footer = document.querySelector("footer.site-footer");
    if (footer) {
      const settings = document.createElement("button");
      settings.type = "button";
      settings.textContent = "COOKIE CHOICE";
      settings.style.cssText = "border:0;padding:0;background:none;color:inherit;font:inherit;letter-spacing:inherit;text-decoration:underline;cursor:pointer";
      settings.addEventListener("click", () => ask(true));
      footer.append(settings);
    }
  }
  for (const node of document.querySelectorAll("[data-cookie-settings]")) node.addEventListener("click", () => ask(true));
})();
`;
