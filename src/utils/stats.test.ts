import { describe, expect, it } from "vitest";
import {
  computeStats,
  formatIndicatorValue,
  formatPercentChange,
  formatSignedDelta,
} from "./stats";
import { getIndicatorByCode } from "../constants/indicators";

describe("stats utilities", () => {
  it("returns null for empty points", () => {
    expect(computeStats([])).toBeNull();
  });

  it("computes latest, previous, min, max, average and deltas", () => {
    const stats = computeStats([
      { dateLabel: "01/10/2026", isoDate: "2026-10-01", value: 10 },
      { dateLabel: "01/11/2026", isoDate: "2026-11-01", value: 8 },
      { dateLabel: "01/12/2026", isoDate: "2026-12-01", value: 12 },
    ]);
    expect(stats).not.toBeNull();
    expect(stats!.latest.value).toBe(12);
    expect(stats!.previous?.value).toBe(8);
    expect(stats!.min.value).toBe(8);
    expect(stats!.max.value).toBe(12);
    expect(stats!.average).toBe(10);
    expect(stats!.deltaAbs).toBe(2);
    expect(stats!.deltaPct).toBeCloseTo(20);
  });

  it("handles single point and zero initial value safely", () => {
    const stats = computeStats([{ dateLabel: "01/12/2026", isoDate: "2026-12-01", value: 0 }]);
    expect(stats!.previous).toBeNull();
    expect(stats!.deltaAbs).toBe(0);
    expect(stats!.deltaPct).toBeNull();
  });

  it("formats currency and percentage indicators in pt-BR", () => {
    const selic = getIndicatorByCode(432);
    const ptax = getIndicatorByCode(1);
    expect(formatIndicatorValue(13.75, selic)).toBe("13,75%");
    expect(formatIndicatorValue(5.6779, ptax)).toBe("R$ 5,6779");
  });

  it("formats signed deltas for percentage points and currency", () => {
    const selic = getIndicatorByCode(432);
    const ptax = getIndicatorByCode(1);
    expect(formatSignedDelta(0.5, selic)).toBe("+0,50 p.p.");
    expect(formatSignedDelta(-0.25, selic)).toBe("-0,25 p.p.");
    expect(formatSignedDelta(0.1234, ptax)).toBe("+R$ 0,1234");
  });

  it("formats relative percentage changes and null fallback", () => {
    expect(formatPercentChange(12.345)).toBe("+12,35%");
    expect(formatPercentChange(-4.2)).toBe("-4,20%");
    expect(formatPercentChange(null)).toBe("—");
  });
});
