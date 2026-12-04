// Renders /about from about.config.json. Facts come from that file. Placeholder
// sections stay visibly marked until placeholder is set to false.

const SOCIAL_HOSTS = new Set(["www.instagram.com", "www.tiktok.com", "x.com", "www.facebook.com", "t.me"]);

const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

function httpsHref(value) {
  const url = new URL(value);
  if (url.protocol !== "https:" || url.username || url.password || !SOCIAL_HOSTS.has(url.hostname)) {
    throw new Error(`About page social link is not an allowed https URL: ${value}`);
  }
  return url.href;
}

function sitePath(value) {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//")) {
    throw new Error("About page support link must be a path on this site, such as /#membership.");
  }
  return value;
}

function block(text) {
  return esc(text).replace(/\n/g, "<br>");
}

export function renderAboutPage(config) {
  const owner = config.owner || {};
  const manager = config.manager || {};
  const developer = config.developer || {};
  const story = config.story || {};
  const support = config.support || {};
  const socials = (config.socials || []).map((item) => ({
    name: item.name,
    handle: item.handle,
    href: httpsHref(item.href)
  }));
  const supportHref = sitePath(support.href || "/#membership");
  const marked = (section) => section.placeholder ? `<p class="about-flag">Placeholder copy. Edit about.config.json, then set "placeholder" to false.</p>` : "";
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="description" content="About the owner of NASER: Gulwais Fazlee, Naser LLC, Newport News, VA.">
  <meta name="theme-color" content="#7868ff">
  <meta name="robots" content="index, follow">
  <title>${esc(config.title || "About the owner")} | Naser Services</title>
  <link rel="canonical" href="https://www.naser.trade/about">
  <link rel="stylesheet" href="/styles.css">
</head>
<body class="glass about-page">
  <a class="skip" href="#main">Skip to content</a>
  <header class="topbar">
    <div class="wrap header-row">
      <a class="brand" href="/"><img class="brand-mark" src="/favicon.svg" alt="" width="32" height="32"> Naser Services</a>
      <nav aria-label="Main navigation">
        <a href="/">Home</a><a href="/community">Community</a><a href="/about" aria-current="page">About</a><a href="/#membership">Plans</a><a href="/guide">Guide</a><a href="/dashboard">Dashboard</a>
      </nav>
    </div>
  </header>
  <main id="main" class="wrap about-main">
    <p class="label">NASER HQ</p>
    <h1>${esc(config.title || "About the owner")}</h1>
    <p class="muted about-intro">${esc(config.intro || "")}</p>
    <div class="about-grid">
      <article class="about-card">
        <p class="label">Owner</p>
        <h2>${esc(owner.name)}</h2>
        <p>${esc(owner.role)}</p>
        <p class="muted">${esc(owner.organization)} · ${esc(owner.location)}</p>
      </article>
      <article class="about-card">
        <p class="label">Manager</p>
        <h2>${esc(manager.name)}</h2>
        <p>${esc(manager.role)}${manager.publicName ? ` · ${esc(manager.publicName)}` : ""}</p>
        <p class="muted">${esc(manager.summary || "")}</p>
      </article>
    </div>
    <section class="about-card" aria-labelledby="about-developer">
      <p class="label">Build</p>
      <h2 id="about-developer">${esc(developer.heading || "Developer")}</h2>
      ${marked(developer)}
      <p>${block(developer.body || "")}</p>
    </section>
    <section class="about-card" aria-labelledby="about-story">
      <p class="label">History</p>
      <h2 id="about-story">${esc(story.heading || "Our story")}</h2>
      ${marked(story)}
      <p>${block(story.body || "")}</p>
    </section>
    <section class="about-card" aria-labelledby="about-socials">
      <p class="label">Official profiles</p>
      <h2 id="about-socials">Find NASER</h2>
      <ul class="about-socials">
        ${socials.map((item) => `<li><a href="${esc(item.href)}" rel="noopener noreferrer">${esc(item.name)} <span>${esc(item.handle)}</span></a></li>`).join("")}
      </ul>
    </section>
    <section class="about-card" aria-labelledby="about-support">
      <p class="label">Plans</p>
      <h2 id="about-support">${esc(support.heading || "Support the project")}</h2>
      <p>${esc(support.body || "")}</p>
      <p class="actions"><a class="button primary" href="${esc(supportHref)}">${esc(support.label || "See plans")}</a></p>
    </section>
  </main>
</body>
</html>`;
}
