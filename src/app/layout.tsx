import type { Metadata, Viewport } from "next";
import { Inter, Literata } from "next/font/google";
import { LocaleProvider } from "@/components/LocaleProvider";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getLocale } from "@/lib/i18n";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "cyrillic"],
  variable: "--font-inter",
  display: "swap",
});

const literata = Literata({
  subsets: ["latin", "cyrillic"],
  variable: "--font-literata",
  display: "swap",
});

export const metadata: Metadata = {
  title: "KlinikaNavbat — onlayn navbat",
  description:
    "Kichik klinikalar uchun onlayn navbat olish: shifokorni tanlang, bo'sh vaqtni tanlang, darhol navbat kodini oling.",
  applicationName: "KlinikaNavbat",
};

export const viewport: Viewport = {
  themeColor: "#fbf8f2",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const locale = await getLocale();

  return (
    <html
      lang={locale}
      // The Telegram Web App script writes viewport variables onto <html>
      // before React hydrates, so the first paint differs from the server HTML.
      suppressHydrationWarning
      className={`${inter.variable} ${literata.variable} h-full antialiased`}
    >
      <body className="flex min-h-dvh flex-col">
        <script src="https://telegram.org/js/telegram-web-app.js" async />
        <LocaleProvider initialLocale={locale}>
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </LocaleProvider>
      </body>
    </html>
  );
}
