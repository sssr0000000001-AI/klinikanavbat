const API_ROOT = "https://api.telegram.org";

export type TelegramKeyboardButton = {
  text: string;
  web_app?: { url: string };
  url?: string;
};

export type TelegramMessage = {
  chat_id: number;
  text: string;
  parse_mode?: "HTML";
  reply_markup?: { inline_keyboard: TelegramKeyboardButton[][] };
};

export function botToken(): string | null {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  return token ? token : null;
}

export function siteUrl(): string {
  const configured =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || process.env.SITE_URL?.trim() || "";
  const base = configured || "http://localhost:3000";
  return base.replace(/\/+$/, "");
}

export async function sendTelegramMessage(
  token: string,
  chatId: number,
  text: string,
  options: { replyMarkup?: TelegramMessage["reply_markup"] } = {},
): Promise<void> {
  const payload: TelegramMessage = {
    chat_id: chatId,
    text,
    parse_mode: "HTML",
    ...(options.replyMarkup ? { reply_markup: options.replyMarkup } : {}),
  };

  const response = await fetch(API_ROOT + "/bot" + token + "/sendMessage", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const detail = await response.text();
    console.error("telegram sendMessage failed", response.status, detail.slice(0, 300));
  }
}
