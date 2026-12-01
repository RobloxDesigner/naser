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
  { name: "staffapps", description: "Show staff application counts (staff only)", type: 1 }
];
// PUT replaces the server's command list for this app, so /staffapps is included above and nothing else is lost.
const r = await fetch(`https://discord.com/api/v10/applications/${app}/guilds/${guild}/commands`, {
  method: "PUT", headers: { Authorization: `Bot ${token}`, "Content-Type": "application/json" }, body: JSON.stringify(commands)
});
console.log(r.status, r.ok ? `Registered ${commands.length} commands: ${commands.map((c) => "/" + c.name).join(" ")}` : await r.text());
