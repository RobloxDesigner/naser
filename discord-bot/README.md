# naser.trade Discord bot (Python)

Keeps Naser Bot **online** in the server and answers `!help`, `!site`, `!links`, `!plans`, `!profile <handle>` and `!discord`.
Public information only. The slash commands (`/help`, `/links`, ...) are still answered by the website through the Interactions Endpoint URL, so
they work even when this program is off. Plans, roles and announcements also stay on the website.

## Set up (Windows)
1. Install Python 3.11+ from python.org (tick "Add python.exe to PATH").
2. In the Discord Developer Portal > Naser Bot > **Bot**, turn on **Message Content Intent** and save.
3. In PowerShell:
```powershell
cd "$env:USERPROFILE\OneDrive\Desktop\Website\naser-repo\discord-bot"
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```
4. Open `.env` in Notepad and paste the bot token after `DISCORD_BOT_TOKEN=` (never share it or commit it).
5. Run it: `python bot.py`. The bot turns green in the member list.

## Keeping it online 24/7
It only shows online while `bot.py` is running. Run it on a computer that stays on, or on a small always-on host
(a cheap VPS, Railway, Fly.io). A Cloudflare Worker cannot hold this kind of connection.

## Notes
- Needs the bot to have View Channels, Send Messages and Read Message History in the channels where people use it.
- Not tested on a live server yet: report any error text and it will be fixed.
