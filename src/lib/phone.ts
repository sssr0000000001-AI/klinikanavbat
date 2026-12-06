/**
 * Uzbekistan phone numbers are +998 followed by 9 digits: a 2-digit operator
 * code plus 7 subscriber digits. We accept the shapes people actually type and
 * normalise everything to E.164 before it reaches the database.
 */
const OPERATOR_CODES = ["33", "88", "90", "91", "93", "94", "95", "97", "98", "99"];
const FULL = /^\+998(33|88|90|91|93|94|95|97|98|99)\d{7}$/;

export type PhoneResult =
  | { ok: true; value: string }
  | { ok: false; reason: "empty" | "format" | "operator" };

export function normalizePhone(input: string): PhoneResult {
  const raw = (input ?? "").trim();
  if (!raw) return { ok: false, reason: "empty" };

  const digits = raw.replace(/[\s()\-.]/g, "");
  let local: string | null = null;

  if (digits.startsWith("+998")) local = digits.slice(4);
  else if (digits.startsWith("998")) local = digits.slice(3);
  else if (digits.startsWith("00") && digits.slice(2).startsWith("998")) local = digits.slice(5);
  else if (digits.startsWith("+")) local = null;
  else local = digits;

  if (!local || !/^\d{9}$/.test(local)) return { ok: false, reason: "format" };
  if (!OPERATOR_CODES.includes(local.slice(0, 2))) return { ok: false, reason: "operator" };

  return { ok: true, value: `+998${local}` };
}

export function isValidPhone(input: string): boolean {
  return normalizePhone(input).ok;
}

export function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 12) return phone;
  return "+998 " + digits.slice(3, 5) + " *** " + digits.slice(-2);
}
