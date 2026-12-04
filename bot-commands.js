/* Shared bot commands: ONE source for Discord, Telegram, Facebook Messenger, X (inside the Worker) and the Root bot.
   Plain functions with no imports or exports, like market-quotes.js: build.mjs inlines this file into the Worker, and
   naser-root-bot/sync-core.mjs copies it into the Root bot. Public information only, so nothing here needs a login. */
const BOT_COMMANDS = [
  { name: "help", about: "List every command" },
  { name: "site", about: "Website, guide, updates and your own page" },
  { name: "links", about: "Official accounts (only these are us)" },
  { name: "plans", about: "Free, Silver, Gold and Champion memberships" },
  { name: "trial", about: "Free 30-day membership trial" },
  { name: "support", about: "Open a support ticket" },
  { name: "interview", about: "Request an interview" },
  { name: "ads", about: "Premium Ad (sponsored placement)" },
  { name: "profile", about: "Look up a member page", arg: "handle" },
  { name: "roles", about: "Update your Discord roles" },
  { name: "discord", about: "Join the NASER HQ Discord" }
];
const BOT_ALIASES = {
  start: "help", commands: "help", website: "site", guide: "site", socials: "links", official: "links", accounts: "links",
  membership: "plans", upgrades: "plans", premium: "ads", sponsor: "ads", ticket: "support", invite: "discord", join: "discord",
  user: "profile", page: "profile", role: "roles"
};
const BOT_HANDLE = /^[a-z0-9_]{3,20}$/;
const BOT_PROJECT_START = "2026-11-28"; // the project started 3 days before 1 Dec 2026; the day count below is computed, so it never goes stale
function botProjectNote(site, now = Date.now()) {
  const days = Math.max(0, Math.floor((now - Date.parse(`${BOT_PROJECT_START}T12:00:00Z`)) / 86400000));
  const ago = days === 0 ? "today" : days === 1 ? "1 day ago" : `${days} days ago`;
  return `Soon you will be able to use the Root and Discord bot from your browser at ${site}\nPublic info about this project: ${site}\nProject started ${ago}.`;
}

// "/help", "!help", "/help@NaserBot", "help" (only where bare words are allowed), "@devnaserhim /profile naser" (X).
function parseBotCommand(raw, opts = {}) {
  let text = String(raw ?? "").replace(/\s+/g, " ").trim().slice(0, 300);
  if (opts.stripMentions) text = text.replace(/^(@\w+ )+/, "");
  const m = text.match(/^([/!])?([a-zA-Z][a-zA-Z0-9_-]{0,31})(?:@(\w+))?(?: (.*))?$/);
  if (!m || (!m[1] && !opts.bare)) return null;
  const typed = m[2].toLowerCase();
  const name = BOT_ALIASES[typed] || typed;
  const known = BOT_COMMANDS.some((c) => c.name === name);
  return { name: known ? name : null, typed, prefixed: Boolean(m[1]), target: m[3] || "", arg: (m[4] || "").trim() };
}

// Cuts a reply to fit a platform limit (X is 280) by whole lines, then by characters as a last resort.
function fitBotText(text, max) {
  if (!max || text.length <= max) return text;
  const lines = text.split("\n");
  let out = "";
  for (const line of lines) {
    const next = out ? `${out}\n${line}` : line;
    if (next.length > max) break;
    out = next;
  }
  return out || `${text.slice(0, max - 1)}…`;
}

// ctx: { site, discord, root, prefix ("/" or "!"), bare, stripMentions, botName, replyUnknown, maxLen,
//        lookup(handle) -> Promise<{ handle, name, plan? } | null> }
// Returns { text } to send, or null when the message is not for the bot (so nobody is spammed).
async function runBotCommand(raw, ctx = {}) {
  const parsed = parseBotCommand(raw, ctx);
  if (!parsed) return null;
  if (parsed.target && ctx.botName && parsed.target.toLowerCase() !== String(ctx.botName).toLowerCase()) return null;
  const site = String(ctx.site || "https://naser.trade").replace(/\/+$/, "");
  const discord = ctx.discord || "https://discord.gg/6q2w4ks72c";
  const root = ctx.root || ""; // Root is invite-only: set ROOT_URL to the community invite link when you have one
  const p = ctx.prefix || "/";
  const reply = (text) => ({ text: fitBotText(text, ctx.maxLen) });
  const off = new Set(Array.isArray(ctx.disabled) ? ctx.disabled : []);
  // A bare word that is not a command is ordinary chat, so it never gets a reply; only a typed / or ! can be "unknown".
  if (!parsed.name) return ctx.replyUnknown === false || !parsed.prefixed ? null : reply(`Unknown command. Type ${p}help to see what I can do.`);
  if (off.has(parsed.name)) return reply("That command is turned off.");
  switch (parsed.name) {
    case "help":
      return reply(`NASER HQ commands\n${BOT_COMMANDS.filter((c) => !off.has(c.name)).map((c) => `${p}${c.name}${c.arg ? ` <${c.arg}>` : ""} · ${c.about}`).join("\n")}\nOfficial site: ${site}\n\n${botProjectNote(site, ctx.now)}`);
    case "site":
      return reply(`naser.trade\nSite: ${site}\nGuide: ${site}/guide\nUpdates: ${site}/#updates\nOwner page: ${site}/u/naser\nClaim your own page: ${site}/#claim\n\n${botProjectNote(site, ctx.now)}`);
    case "links":
      return reply(["Official channels (only these are us):", `Site: ${site}`, `Profile: ${site}/u/naser`, `Discord: ${discord}`, root ? `Root: ${root}` : "Root: Naser Services (invite-only, ask in the Discord)",
        "X: https://x.com/devnaserhim", "Instagram: https://www.instagram.com/dev.naser", "TikTok: https://www.tiktok.com/@naser.him",
        "Telegram: https://t.me/naserhim", "Twitch: https://www.twitch.tv/naserhim", "Facebook: https://www.facebook.com/profile.php?id=61584451554254",
        "If someone else claims to be staff, it is not us."].join("\n"));
    case "plans":
      return reply(`Memberships: Free, Silver, Gold and Champion.\nCompare plans: ${site}/#membership\nFree 30-day membership trial: open a support ticket in Discord (${discord}), subject to eligibility.`);
    case "trial":
      return reply(`Join the Discord for the $100 plan for 1 month free before public release: ${discord}\nTo claim the free 30-day membership trial, open a support ticket there (subject to eligibility).\nDetails: ${site}/#trial`);
    case "support":
      return reply(`Need help? Open a support ticket in the NASER HQ Discord: ${discord}\nOnly the accounts listed by ${p}links are us.`);
    case "interview":
      return reply(`Interview requests: use the form on ${site} (business name and preferred Eastern time), or open a ticket in #Report on the NASER HQ Discord (${discord}). An interview is confirmed when NASER HQ replies.`);
    case "ads":
      return reply(`Premium Ad: a sponsored placement advertised at $8.99 per month, with a planned 500-member cap. NASER HQ reviews submissions and labels approved placements as sponsored. Paid checkout is still pending.\nDetails: ${site}/#premium-ad`);
    case "roles":
      return reply(`Update your roles by signing in to Discord or Root via the bot. Soon.\n${site}`);
    case "discord":
      return reply(`NASER HQ Discord: ${discord}`);
    case "profile": {
      const handle = parsed.arg.replace(/^@/, "").toLowerCase();
      if (!handle) return reply(`Usage: ${p}profile <handle>\nExample: ${p}profile naser`);
      if (!BOT_HANDLE.test(handle)) return reply("A handle is 3 to 20 letters, numbers or underscores.");
      let found = null;
      try { found = ctx.lookup ? await ctx.lookup(handle) : undefined; } catch { found = undefined; }
      if (found === null) return reply(`No public page for @${handle} yet. Claim yours: ${site}/#claim`);
      if (!found) return reply(`${site}/u/${handle}`);
      return reply(`${found.name} (@${found.handle})${found.plan ? ` · ${found.plan} plan` : ""}\n${site}/u/${found.handle}`);
    }
  }
  return null;
}
