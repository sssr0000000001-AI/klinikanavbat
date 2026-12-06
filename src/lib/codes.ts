import { randomInt } from "node:crypto";

/**
 * Appointment codes are short on purpose: patients read them out over the
 * phone or type them into the lookup form. NV-4821 is the reference shape.
 */
export function generateCode(): string {
  return `NV-${randomInt(1000, 10000)}`;
}
