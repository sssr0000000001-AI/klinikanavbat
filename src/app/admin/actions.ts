"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { safeEqual } from "@/lib/password";
import { requireAdmin } from "@/lib/admin-auth";
import { createSessionToken, SESSION_COOKIE, sessionCookieOptions } from "@/lib/session";
import { updateAppointmentStatus, type AppointmentStatus } from "@/lib/booking";

export type LoginState = { error?: string };

export async function loginAction(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  const expectedUsername = process.env.ADMIN_USERNAME ?? "admin";
  const expectedPassword = process.env.ADMIN_PASSWORD ?? "";

  const ok =
    expectedPassword.length > 0 &&
    safeEqual(username, expectedUsername) &&
    safeEqual(password, expectedPassword);

  if (!ok) return { error: "invalid" };

  const token = await createSessionToken(username);
  (await cookies()).set(SESSION_COOKIE, token, sessionCookieOptions);
  redirect("/admin");
}

export async function logoutAction() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/admin/login");
}

const ALLOWED_STATUS: AppointmentStatus[] = ["pending", "arrived", "cancelled", "no_show"];

export async function updateStatusAction(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "") as AppointmentStatus;

  if (!id || !ALLOWED_STATUS.includes(status)) return;

  await updateAppointmentStatus(id, status);
  revalidatePath("/admin");
}
