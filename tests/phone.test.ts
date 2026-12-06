import { describe, expect, it } from "vitest";
import { isValidPhone, maskPhone, normalizePhone } from "@/lib/phone";

describe("normalizePhone", () => {
  it("accepts the canonical +998 format", () => {
    expect(normalizePhone("+998901234567")).toEqual({ ok: true, value: "+998901234567" });
  });

  it("accepts local and spaced variants", () => {
    expect(normalizePhone("901234567")).toEqual({ ok: true, value: "+998901234567" });
    expect(normalizePhone("+998 90 123 45 67")).toEqual({ ok: true, value: "+998901234567" });
    expect(normalizePhone("(998) 90-123-45-67")).toEqual({ ok: true, value: "+998901234567" });
    expect(normalizePhone("998901234567")).toEqual({ ok: true, value: "+998901234567" });
  });

  it("rejects numbers that are too short or too long", () => {
    expect(normalizePhone("+99890123456").ok).toBe(false);
    expect(normalizePhone("+9989012345678").ok).toBe(false);
    expect(normalizePhone("12345").ok).toBe(false);
  });

  it("rejects unknown operator codes", () => {
    expect(normalizePhone("+998801234567")).toEqual({ ok: false, reason: "operator" });
    expect(normalizePhone("+998701234567")).toEqual({ ok: false, reason: "operator" });
  });

  it("rejects an empty value", () => {
    expect(normalizePhone("   ")).toEqual({ ok: false, reason: "empty" });
  });

  it("accepts every operator code used in Uzbekistan", () => {
    for (const prefix of ["33", "88", "90", "91", "93", "94", "95", "97", "98", "99"]) {
      expect(isValidPhone("+998" + prefix + "1234567")).toBe(true);
    }
  });

  it("masks the middle of the number", () => {
    expect(maskPhone("+998901234567")).toBe("+998 90 *** 67");
  });
});
