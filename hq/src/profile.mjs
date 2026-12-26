import { esc, html } from "./lib.mjs";
import { COMPANY, OFFICIAL_ACCOUNTS, PROFILE } from "./data.mjs";
import { icon, brandLogo } from "./icons.mjs";
import { CHECK, layout } from "./pages.mjs";

const external = 'rel="noopener noreferrer" target="_blank"';

function connection(a) {
  const check = a.onDiscord ? `<span class="pf-check" title="Linked on Discord">${CHECK}<span class="sr">Linked on Discord</span></span>` : "";
  return `<li><a href="${esc(a.url)}"${a.id === "site" ? "" : " " + external}>
    <span class="pf-logo b-${a.id}">${a.id === "site" ? icon("globe") : brandLogo(a.id)}</span>
    <span class="pf-who"><strong>${esc(a.handle)}</strong>${check}<span class="muted small">${esc(a.label)}${a.note ? " \xB7 " + esc(a.note) : ""}</span></span>
    ${icon("out")}</a></li>`;
}

export function profilePage(request, env, member) {
  const official = [...PROFILE.sites, ...OFFICIAL_ACCOUNTS].filter((a) => a.url);
  const discord = OFFICIAL_ACCOUNTS.find((a) => a.id === "discord");
  const main = `<div class="pf">
  <canvas class="pf-fx" data-embers aria-hidden="true"></canvas>
  <div class="pf-banner"></div>
  <section class="pf-head">
    <div class="pf-top"><span class="pf-av"><img src="/hq/static/n.svg" alt="" width="96" height="96"></span><p class="pf-status">${esc(PROFILE.status)}</p></div>
    <h2 class="pf-name">${esc(PROFILE.name)}</h2>
    <p class="pf-sub">${esc(PROFILE.username)} \xB7 ${esc(PROFILE.tagline)}</p>
    <p class="pf-bio">Founder of Naser Hub and ${esc(COMPANY.name)}.</p>
    <p class="pf-safe"><strong>An account or site that isn't on this page isn't run by Naser LLC.</strong> Staff will never DM you. <a href="/verify">Check a link or message</a></p>
  </section>
  <div class="pf-cols">
    <section class="pf-links" aria-labelledby="pf-links"><h3 id="pf-links">Official Naser LLC sites and accounts</h3>
      <ul class="pf-list">${official.map(connection).join("")}</ul>
      <h3>Naser's own accounts</h3>
      <ul class="pf-list">${PROFILE.personal.map(connection).join("")}</ul>
      <p class="small muted">A check means the site or account is linked on Naser's own Discord profile. It isn't a verification badge from that platform.</p>
    </section>
    <div class="pf-side">
      <section class="pf-card"><h3>Working on</h3>
        <div class="pf-act"><span class="pf-art">HS</span><div><strong>Hospital Siege</strong><span class="muted small">Naser's Roblox game, in private beta</span></div></div>
        <a class="btn ghost" href="https://hospital.naser.trade/">See the game</a></section>
      <section class="pf-card"><h3>Community</h3>
        <div class="pf-act"><span class="pf-logo b-discord">${brandLogo("discord")}</span><div><strong>${esc(discord.handle)}</strong><span class="muted small">${esc(discord.note)} on Discord</span></div></div>
        <a class="btn" href="${esc(discord.url)}" ${external}>Join the server</a></section>
      <section class="pf-card"><h3>On Discord since</h3><p class="pf-since">${esc(PROFILE.onDiscordSince)}</p></section>
    </div>
  </div>
</div>`;
  return html(layout({ title: PROFILE.name, active: "/u/naser", member, main, path: "/u/naser", scripts: ["/hq/static/profile.js"], description: "Naser's official profile: the official Naser LLC sites and accounts, and Naser's own." }));
}
