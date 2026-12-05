"""naser.trade Discord bot (Python, discord.py).

Stays online in the server (green dot) and answers "!" commands with public information only.
It does NOT replace the slash commands: those are answered by the website itself
(https://www.naser.trade/api/discord/interactions), so they keep working even when this bot is off.

Run:  python bot.py        (needs DISCORD_BOT_TOKEN in the environment or in a .env file, see README.md)
"""
import os
import re
import sys

import aiohttp
import discord
from discord.ext import commands

SITE = "https://www.naser.trade"
DISCORD_INVITE = "https://discord.gg/M95UEUUpth"
PREFIX = "!"
HANDLE = re.compile(r"^[a-z0-9_]{3,20}$")

LINKS = (
    "Official naser.trade accounts (only these are us):\n"
    f"Website: {SITE}\n"
    f"Discord: {DISCORD_INVITE}\n"
    "X: https://x.com/devnaserhim\n"
    "TikTok: https://www.tiktok.com/@naser.him\n"
    "Instagram: https://www.instagram.com/757meeladfazlee/\n"
    "Telegram: https://t.me/naserhim\n"
    "Root: https://rootapp.gg/drifthub"
)

PLANS = (
    "naser.trade memberships (ages 13+; under 18s need a parent or guardian to buy):\n"
    "Free: your own page, 6 socials, 3 game IDs\n"
    "Silver $2.99/mo: badge, avatar, 16 socials, backgrounds\n"
    "Gold $7.99/mo: banner, view counter, music on your page\n"
    "Champion $11.99/mo: everything in Gold, Champion glow, direct line to the owner\n"
    f"Details: {SITE}/guide"
)

HELP = (
    "naser.trade bot commands:\n"
    "!help   this list\n"
    "!site   website, guide and your own page\n"
    "!links  official accounts\n"
    "!plans  memberships\n"
    "!profile <handle>   look up a member page\n"
    "!discord   invite link"
)

intents = discord.Intents.default()
intents.message_content = True  # turn on "Message Content Intent" in the Developer Portal > Bot
bot = commands.Bot(command_prefix=PREFIX, intents=intents, help_command=None)


async def say(ctx: commands.Context, text: str) -> None:
    # Public replies, no link previews, never ping anyone.
    await ctx.reply(text, mention_author=False, suppress_embeds=True, allowed_mentions=discord.AllowedMentions.none())


@bot.event
async def on_ready() -> None:
    await bot.change_presence(activity=discord.Activity(type=discord.ActivityType.watching, name="naser.trade"))
    print(f"Logged in as {bot.user} (id {bot.user.id}) in {len(bot.guilds)} server(s)")


@bot.command(name="help", aliases=["commands", "start"])
async def help_cmd(ctx: commands.Context) -> None:
    await say(ctx, HELP)


@bot.command(name="site", aliases=["website", "guide"])
async def site_cmd(ctx: commands.Context) -> None:
    await say(ctx, f"Website: {SITE}\nGuide: {SITE}/guide\nMake your own page: {SITE}/home#profile")


@bot.command(name="links", aliases=["socials", "official", "accounts"])
async def links_cmd(ctx: commands.Context) -> None:
    await say(ctx, LINKS)


@bot.command(name="plans", aliases=["membership", "upgrades"])
async def plans_cmd(ctx: commands.Context) -> None:
    await say(ctx, PLANS)


@bot.command(name="discord", aliases=["invite", "join"])
async def discord_cmd(ctx: commands.Context) -> None:
    await say(ctx, f"Join naser.trade on Discord: {DISCORD_INVITE}")


@bot.command(name="profile", aliases=["user", "page"])
async def profile_cmd(ctx: commands.Context, handle: str = "") -> None:
    handle = handle.lower().lstrip("@")
    if not HANDLE.match(handle):
        await say(ctx, "Usage: !profile <handle>  (3 to 20 letters, numbers or underscores)")
        return
    try:
        async with aiohttp.ClientSession() as session:
            async with session.get(f"{SITE}/api/profiles/{handle}", timeout=aiohttp.ClientTimeout(total=8)) as res:
                if res.status == 404:
                    await say(ctx, f"No public page named {handle}. Claim yours at {SITE}/home#profile")
                    return
                if res.status != 200:
                    await say(ctx, "The site did not answer. Try again shortly.")
                    return
                data = await res.json()
    except (aiohttp.ClientError, TimeoutError):
        await say(ctx, "The site did not answer. Try again shortly.")
        return
    profile = data.get("profile", data) if isinstance(data, dict) else {}
    name = profile.get("displayName") or handle
    await say(ctx, f"{name} (@{handle}): {SITE}/u/{handle}")


def read_token() -> str:
    token = os.environ.get("DISCORD_BOT_TOKEN", "").strip()
    if not token:
        env_file = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".env")
        if os.path.exists(env_file):
            with open(env_file, encoding="utf-8") as handle:
                for line in handle:
                    key, _, value = line.strip().partition("=")
                    if key == "DISCORD_BOT_TOKEN":
                        token = value.strip().strip('"').strip("'")
    return token


if __name__ == "__main__":
    token = read_token()
    if not token:
        sys.exit("Set DISCORD_BOT_TOKEN (environment variable or a .env file next to bot.py). See README.md.")
    bot.run(token)
