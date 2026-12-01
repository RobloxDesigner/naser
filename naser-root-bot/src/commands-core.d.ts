export interface BotContext {
  site?: string; discord?: string; root?: string; prefix?: string; bare?: boolean; stripMentions?: boolean; botName?: string;
  replyUnknown?: boolean; maxLen?: number; now?: number;
  lookup?: (handle: string) => Promise<{ handle: string; name: string; plan?: string } | null | undefined>;
}
export function runBotCommand(raw: string, ctx?: BotContext): Promise<{ text: string } | null>;
export function parseBotCommand(raw: string, opts?: BotContext): { name: string | null; typed: string; prefixed: boolean; target: string; arg: string } | null;
export function fitBotText(text: string, max?: number): string;
export const BOT_COMMANDS: { name: string; about: string; arg?: string }[];
