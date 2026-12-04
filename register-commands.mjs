// Registers every public slash command (from bot-commands.js, the same list Telegram, Messenger, X and Root use) plus /staffapps
// for the NASER HQ server. Run it once, and again whenever the command list changes.
// Run in PowerShell (the token is read from your environment and is never written to a file):
//   $env:DISCORD_BOT_TOKEN="..."; $env:DISCORD_CLIENT_ID="..."; $env:DISCORD_GUILD_ID="..."; node register-commands.mjs
import { readFileSync } from "node:fs";
const { DISCORD_BOT_TOKEN: token, DISCORD_CLIENT_ID: app, DISCORD_GUILD_ID: guild } = process.env;
if (!token || !app || !guild) { console.error("Set DISCORD_BOT_TOKEN, DISCORD_CLIENT_ID and DISCORD_GUILD_ID first."); process.exit(1); }
const { BOT_COMMANDS } = new Function(readFileSync(new URL("./bot-commands.js", import.meta.url), "utf8") + "; return { BOT_COMMANDS };")();
const commands = [
  ...BOT_COMMANDS.map((c) => ({
    name: c.name, description: c.about, type: 1,
    ...(c.arg ? { options: [{ type: 3, name: c.arg, description: "Member handle, for example naser", required: false, max_length: 20 }] } : {})
  })),
  { name: "staffapps", description: "Show staff application counts (staff only)", type: 1 },
  { name: "staffkick", description: "Kick a member (staff, below your role)", type: 1, options: [{ type: 6, name: "user", description: "Member", required: true }] },
  { name: "staffban", description: "Ban a member (staff, below your role)", type: 1, options: [{ type: 6, name: "user", description: "Member", required: true }, { type: 3, name: "reason", description: "Audit note", required: false }] },
  { name: "stafftimeout", description: "Timeout a member (staff, below your role)", type: 1, options: [{ type: 6, name: "user", description: "Member", required: true }, { type: 4, name: "minutes", description: "10, 60, or 1440", required: true, choices: [{ name: "10 minutes", value: 10 }, { name: "1 hour", value: 60 }, { name: "1 day", value: 1440 }] }] },
  { name: "staffrole", description: "Add or remove a role below yours", type: 1, options: [{ type: 6, name: "user", description: "Member", required: true }, { type: 3, name: "role", description: "Role name", required: true }, { type: 3, name: "op", description: "add or remove", required: true, choices: [{ name: "add", value: "add" }, { name: "remove", value: "remove" }] }] },
  { name: "stafflog", description: "Last staff actions (owner only)", type: 1 }
];
// PUT replaces the server's command list for this app, so /staffapps is included above and nothing else is lost.
const r = await fetch(`https://discord.com/api/v10/applications/${app}/guilds/${guild}/commands`, {
  method: "PUT", headers: { Authorization: `Bot ${token}`, "Content-Type": "application/json" }, body: JSON.stringify(commands)
});
console.log(r.status, r.ok ? `Registered ${commands.length} commands: ${commands.map((c) => "/" + c.name).join(" ")}` : await r.text());
