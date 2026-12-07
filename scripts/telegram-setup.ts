async function main() {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const site = (
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    process.env.SITE_URL?.trim() ||
    "https://example.vercel.app"
  ).replace(/\/+$/, "");
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();

  if (!token) {
    console.error("TELEGRAM_BOT_TOKEN is not set.");
    process.exit(1);
  }

  const url = site + "/api/telegram/webhook";

  const response = await fetch("https://api.telegram.org/bot" + token + "/setWebhook", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      url,
      secret_token: secret || undefined,
      allowed_updates: ["message"],
    }),
  });

  const body = (await response.json()) as { ok?: boolean; description?: string };
  console.log(JSON.stringify(body, null, 2));

  if (!body.ok) {
    console.error("Could not register the webhook.");
    process.exit(1);
  }

  console.log("Webhook registered: " + url);
}

// tsx compiles this file as CommonJS, where top level await is not allowed.
main().catch((error) => {
  console.error(error);
  process.exit(1);
});
