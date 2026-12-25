import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildBcbSeriesUrl,
  fetchBcbSeries,
  fetchComparisonSnapshots,
  formatBrDate,
  normalizeBcbPoints,
  parseBrDateToIso,
} from "./bcbApi";
import { INDICATORS } from "../constants/indicators";

describe("bcbApi", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("uses ultimos/{n} endpoint when count is up to 20", () => {
    expect(buildBcbSeriesUrl(432, 12)).toBe(
      "https://api.bcb.gov.br/dados/serie/bcdata.sgs.432/dados/ultimos/12?formato=json",
    );
    expect(buildBcbSeriesUrl(1, 0)).toContain("/ultimos/1?");
  });

  it("uses date-range endpoint when count exceeds BCB ultimos limit (20)", () => {
    const ref = new Date(2026, 11, 25);
    const url = buildBcbSeriesUrl(433, 24, ref);
    expect(url).toContain("bcdata.sgs.433/dados?formato=json&dataInicial=");
    expect(url).toContain("dataFinal=25/12/2026");
  });

  it("formats Date objects to DD/MM/YYYY", () => {
    expect(formatBrDate(new Date(2026, 0, 5))).toBe("05/01/2026");
  });

  it("converts DD/MM/YYYY Brazilian dates to ISO format", () => {
    expect(parseBrDateToIso("05/12/2026")).toBe("2026-12-05");
    expect(parseBrDateToIso("invalid")).toBe("invalid");
  });

  it("normalizes valid BCB records and filters malformed ones", () => {
    const points = normalizeBcbPoints([
      { data: "01/11/2026", valor: "13.75" },
      { data: "02/11/2026", valor: "13,50" },
      { data: "03/11/2026", valor: "abc" },
      null,
    ]);
    expect(points).toHaveLength(2);
    expect(points[0]).toEqual({ dateLabel: "01/11/2026", isoDate: "2026-11-01", value: 13.75 });
    expect(points[1].value).toBe(13.5);
  });

  it("returns empty array when raw response is not an array", () => {
    expect(normalizeBcbPoints({ error: true })).toEqual([]);
  });

  it("fetches and slices series data to requested count", async () => {
    const many = Array.from({ length: 30 }, (_, idx) => ({
      data: `${String((idx % 28) + 1).padStart(2, "0")}/12/2026`,
      valor: String(5 + idx * 0.01),
    }));
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify(many), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    const data = await fetchBcbSeries(1, 24);
    expect(data).toHaveLength(24);
    expect(data[0].value).toBeCloseTo(5.06);
  });

  it("throws a pt-BR error when HTTP status is not OK", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(new Response("Error", { status: 503 }));
    await expect(fetchBcbSeries(432, 12)).rejects.toThrow(/HTTP 503/);
  });

  it("fetches comparison snapshots and isolates per-indicator failures", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes("sgs.433")) {
        return new Response("down", { status: 500 });
      }
      return new Response(
        JSON.stringify([
          { data: "01/11/2026", valor: "10.00" },
          { data: "01/12/2026", valor: "11.00" },
        ]),
        { status: 200 },
      );
    });

    const snapshots = await fetchComparisonSnapshots(INDICATORS.slice(0, 2));
    expect(snapshots).toHaveLength(2);
    expect(snapshots[0].stats?.latest.value).toBe(11);
    expect(snapshots[1].error).toMatch(/HTTP 500/);
    expect(snapshots[1].stats).toBeNull();
  });
});
