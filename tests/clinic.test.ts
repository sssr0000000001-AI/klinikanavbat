import { describe, expect, it } from "vitest";
import {
  addDays,
  formatDateWithWeekday,
  isSlotInPast,
  isWorkday,
  minutesToTime,
  slotTimes,
  timeToMinutes,
  weekdayIndex,
} from "@/lib/clinic";

describe("slot grid", () => {
  it("covers 09:00 to 16:30 in 30 minute steps", () => {
    const slots = slotTimes(30);
    expect(slots).toHaveLength(16);
    expect(slots[0]).toBe("09:00");
    expect(slots[slots.length - 1]).toBe("16:30");
    expect(slots).toContain("12:00");
    expect(slots).not.toContain("17:00");
  });

  it("converts between minutes and time strings", () => {
    expect(minutesToTime(9 * 60)).toBe("09:00");
    expect(minutesToTime(16 * 60 + 30)).toBe("16:30");
    expect(timeToMinutes("09:00")).toBe(540);
    expect(timeToMinutes("16:30")).toBe(990);
  });
});

describe("weekdays", () => {
  it("uses 0 for Monday and 6 for Sunday", () => {
    expect(weekdayIndex("2026-12-07")).toBe(0);
    expect(weekdayIndex("2026-12-13")).toBe(6);
  });

  it("matches a work day list", () => {
    expect(isWorkday("2026-12-07", [0, 1, 2, 3, 4])).toBe(true);
    expect(isWorkday("2026-12-12", [0, 1, 2, 3, 4])).toBe(false);
  });
});

describe("dates", () => {
  it("moves across month boundaries", () => {
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });

  it("formats a date with its weekday", () => {
    const parts = formatDateWithWeekday("2026-12-07", "uz");
    expect(parts.day).toBe("7");
    expect(parts.weekday.length).toBeGreaterThan(0);
  });
});

describe("past slots", () => {
  it("blocks slots that already started", () => {
    expect(isSlotInPast("2020-01-01", "10:00")).toBe(true);
  });

  it("allows slots far in the future", () => {
    expect(isSlotInPast("2099-01-01", "10:00")).toBe(false);
  });
});
