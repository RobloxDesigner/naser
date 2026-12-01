// NASER HQ bot for Root. It answers !help, /help and the other commands in any channel it can read, as a reply to the message.
// Written from the official Root bot docs (docs.rootapp.com): rootServer.community.channelMessages.on(ChannelMessageEvent.ChannelMessageCreated, ...),
// evt.messageContent / evt.channelId / evt.id, and channelMessages.create({ channelId, content, parentMessageIds }).
import { rootServer, ChannelMessageEvent, ChannelMessageCreatedEvent, ChannelMessageCreateRequest } from "@rootsdk/server-bot";
import { runBotCommand } from "./commands-core.js";

const SITE = "https://www.naser.trade";

// Public member pages come from the site's own read-only API. If the site cannot be reached the command still answers with the page link.
async function lookup(handle: string): Promise<{ handle: string; name: string; plan?: string } | null | undefined> {
  try {
    const response = await fetch(`${SITE}/api/profiles/${encodeURIComponent(handle)}`);
    if (response.status === 404) return null;
    if (!response.ok) return undefined;
    const page: { handle?: string; displayName?: string; plan?: string } = await response.json();
    const plan = page.plan ? page.plan[0].toUpperCase() + page.plan.slice(1) : undefined;
    return { handle: page.handle ?? handle, name: page.displayName ?? handle, plan };
  } catch {
    return undefined;
  }
}

async function onMessage(evt: ChannelMessageCreatedEvent): Promise<void> {
  const text = (evt.messageContent ?? "").trim();
  if (!/^[/!]/.test(text)) return; // only messages that start with / or ! are for the bot, and its own replies never do, so it cannot loop
  const result = await runBotCommand(text, { site: SITE, prefix: "!", lookup, replyUnknown: true, maxLen: 1800 });
  if (!result) return;
  const request: ChannelMessageCreateRequest = { channelId: evt.channelId, content: result.text, parentMessageIds: [evt.id] };
  try {
    await rootServer.community.channelMessages.create(request);
  } catch (error) {
    console.error("Could not reply:", error);
  }
}

(async () => {
  rootServer.community.channelMessages.on(ChannelMessageEvent.ChannelMessageCreated, onMessage);
  await rootServer.lifecycle.start();
})();
