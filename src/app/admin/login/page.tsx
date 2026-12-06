import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { LogoMark } from "@/components/LogoMark";
import { getAdminSession } from "@/lib/admin-auth";
import { getLocale, translate, type TranslationKey } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) redirect("/admin");

  const locale = await getLocale();
  const t = (key: TranslationKey) => translate(locale, key);

  return (
    <div className="mx-auto max-w-sm px-4 py-12 sm:py-20">
      <div className="card p-6 sm:p-7">
        <div className="flex items-center gap-2.5">
          <LogoMark className="h-10 w-10" />
          <div>
            <p className="font-display text-lg leading-none font-semibold">KlinikaNavbat</p>
            <p className="mt-1 text-xs text-ink-mute">{t("admin.title")}</p>
          </div>
        </div>

        <h1 className="mt-6 font-display text-2xl font-semibold">{t("admin.loginTitle")}</h1>
        <p className="mt-1.5 text-sm text-ink-soft">{t("admin.loginSubtitle")}</p>

        <div className="mt-6">
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
