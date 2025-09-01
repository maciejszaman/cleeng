import { isWithinDNDWindow } from "../api";
import * as Types from "../types/types";

describe("DND timeframe blocking or allowing notifications", () => {
  const dnd: Types.DNDWindow = { start: "22:00", end: "07:00" };

  test("06:59:00 should be blocked", () => {
    const result = isWithinDNDWindow("2025-07-28T06:59:00Z", dnd);
    expect(result).toBe(true);
  });

  test("07:01:00 should be allowed", () => {
    const result = isWithinDNDWindow("2025-07-28T07:01:00Z", dnd);
    expect(result).toBe(false);
  });

  test("23:30:00 should be blocked", () => {
    const result = isWithinDNDWindow("2025-07-28T23:30:00Z", dnd);
    expect(result).toBe(true);
  });

  test("21:55:00 should be allowed", () => {
    const result = isWithinDNDWindow("2025-07-28T21:55:00Z", dnd);
    expect(result).toBe(false);
  });
});
