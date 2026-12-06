"use client";

import { useActionState } from "react";
import { Loader2, LogIn } from "lucide-react";
import { loginAction, type LoginState } from "@/app/admin/actions";
import { useI18n } from "@/components/LocaleProvider";

export function LoginForm() {
  const { t } = useI18n();
  const [state, formAction, pending] = useActionState<LoginState, FormData>(loginAction, {});

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label className="label" htmlFor="username">
          {t("admin.username")}
        </label>
        <input
          id="username"
          name="username"
          className="field"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
        />
      </div>

      <div>
        <label className="label" htmlFor="password">
          {t("admin.password")}
        </label>
        <input
          id="password"
          name="password"
          type="password"
          className="field"
          autoComplete="current-password"
          required
        />
      </div>

      {state.error ? (
        <p className="rounded-xl border border-clay/40 bg-clay-soft px-3.5 py-2.5 text-sm text-clay">
          {t("admin.invalid")}
        </p>
      ) : null}

      <button type="submit" disabled={pending} className="btn btn-primary w-full">
        {pending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <LogIn className="h-4 w-4" />
        )}
        {pending ? t("admin.signingIn") : t("admin.signIn")}
      </button>
    </form>
  );
}
