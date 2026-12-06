import { NextResponse, type NextRequest } from "next/server";
import { findByCode } from "@/lib/booking";
import { botToken, sendTelegramMessage, siteUrl } from "@/lib/telegram";
import { formatDateLong } from "@/lib/clinic";

export const dynamic = "force-dynamic";

const STATUS_TEXT: Record<string, string> = {
  pending: "Kutilmoqda",
  arrived: "Keldi",
  cancelled: "Bekor qilindi",
  no_show: "Kelmadi",
};

export async function POST(request: NextRequest) {
  const token = botToken();
  if (!token) {
    return NextResponse.json({ error: "bot_disabled" }, { status: 503 });
  }

  const secret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();
  if (secret && request.headers.get("x-telegram-bot-api-secret-token") !== secret) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let update: {
    message?: { chat: { id: number }; text?: string };
  };
  try {
    update = await request.json();
  } catch {
    return NextResponse.json({ ok: true });
  }

  const message = update.message;
  if (!message) return NextResponse.json({ ok: true });

  const chatId = message.chat.id;
  const text = (message.text ?? "").trim();

  try {
    if (text.startsWith("/start") || text.startsWith("/book") || text.startsWith("/navbat")) {
      await sendTelegramMessage(
        token,
        chatId,
        "<b>KlinikaNavbat</b> — onlayn navbat olish.\n\n" +
          "Quyidagi tugma orqali shifokorni va qulay vaqtni tanlang. " +
          "Tasdiqlagandan keyin navbat kodingiz shu yerga yuboriladi.",
        {
          replyMarkup: {
            inline_keyboard: [
              [{ text: "Navbat olish", web_app: { url: siteUrl() + "/book?source=telegram" } }],
            ],
          },
        },
      );
      return NextResponse.json({ ok: true });
    }

    if (text.startsWith("/code")) {
      const code = text.split(/\s+/)[1]?.toUpperCase() ?? "";
      if (!/^NV-\d{4}$/.test(code)) {
        await sendTelegramMessage(token, chatId, "Kod formatda emas. Masalan: <code>NV-4821</code>");
        return NextResponse.json({ ok: true });
      }

      const appointment = await findByCode(code);
      if (!appointment) {
        await sendTelegramMessage(token, chatId, "Bunday kod topilmadi: <code>" + code + "</code>");
        return NextResponse.json({ ok: true });
      }

      await sendTelegramMessage(
        token,
        chatId,
        "<b>" +
          appointment.code +
          "</b>\n" +
          appointment.doctorName +
          "\n" +
          formatDateLong(appointment.slotDate, "uz") +
          " · " +
          appointment.slotStart.slice(0, 5) +
          "\nHolati: " +
          (STATUS_TEXT[appointment.status] ?? appointment.status),
      );
      return NextResponse.json({ ok: true });
    }

    await sendTelegramMessage(
      token,
      chatId,
      "Buyruqlar: /book — navbat olish, /code NV-4821 — navbatni tekshirish.",
    );
  } catch (error) {
    console.error("telegram webhook failed", error);
  }

  return NextResponse.json({ ok: true });
}
