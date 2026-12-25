import type { IndicatorCode, IndicatorMeta, IndicatorSnapshot, RawBcbPoint, SeriesPoint } from "../types/bcb";
import { computeStats } from "../utils/stats";

const BCB_BASE_URL = "https://api.bcb.gov.br/dados/serie";
const MONTHLY_SERIES = new Set<IndicatorCode>([433, 189]);
const BCB_ULTIMOS_MAX = 20;

export function formatBrDate(date: Date): string {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

export function buildBcbSeriesUrl(
  seriesCode: IndicatorCode,
  count: number,
  referenceDate: Date = new Date(),
): string {
  const safeCount = Math.max(1, Math.min(200, Math.floor(count)));
  if (safeCount <= BCB_ULTIMOS_MAX) {
    return `${BCB_BASE_URL}/bcdata.sgs.${seriesCode}/dados/ultimos/${safeCount}?formato=json`;
  }

  const endDate = new Date(referenceDate.getTime());
  const startDate = new Date(referenceDate.getTime());
  const lookbackDays = MONTHLY_SERIES.has(seriesCode)
    ? Math.ceil(safeCount * 33) + 60
    : Math.ceil(safeCount * 2.2) + 45;
  startDate.setDate(startDate.getDate() - lookbackDays);

  const startStr = formatBrDate(startDate);
  const endStr = formatBrDate(endDate);
  return `${BCB_BASE_URL}/bcdata.sgs.${seriesCode}/dados?formato=json&dataInicial=${startStr}&dataFinal=${endStr}`;
}

export function parseBrDateToIso(dateStr: string): string {
  const parts = dateStr.trim().split("/");
  if (parts.length !== 3) return dateStr;
  const [day, month, year] = parts;
  return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
}

export function normalizeBcbPoints(raw: unknown): SeriesPoint[] {
  if (!Array.isArray(raw)) return [];
  const parsed: SeriesPoint[] = [];
  for (const item of raw as RawBcbPoint[]) {
    if (!item || typeof item.data !== "string" || typeof item.valor !== "string") continue;
    const numeric = Number(item.valor.replace(",", "."));
    if (!Number.isFinite(numeric)) continue;
    parsed.push({
      dateLabel: item.data.trim(),
      isoDate: parseBrDateToIso(item.data),
      value: numeric,
    });
  }
  return parsed;
}

export async function fetchBcbSeries(
  seriesCode: IndicatorCode,
  count: number,
  signal?: AbortSignal,
): Promise<SeriesPoint[]> {
  const safeCount = Math.max(1, Math.min(200, Math.floor(count)));
  const url = buildBcbSeriesUrl(seriesCode, safeCount);
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    signal,
  });

  if (!response.ok) {
    throw new Error(`Falha ao consultar a série ${seriesCode} no BCB (HTTP ${response.status}).`);
  }

  const data: unknown = await response.json();
  const normalized = normalizeBcbPoints(data);
  return normalized.length > safeCount ? normalized.slice(-safeCount) : normalized;
}

export async function fetchComparisonSnapshots(
  indicators: readonly IndicatorMeta[],
  signal?: AbortSignal,
): Promise<IndicatorSnapshot[]> {
  const results = await Promise.all(
    indicators.map(async (meta): Promise<IndicatorSnapshot> => {
      try {
        const points = await fetchBcbSeries(meta.code, 12, signal);
        return {
          meta,
          points,
          stats: computeStats(points),
        };
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          throw err;
        }
        return {
          meta,
          points: [],
          stats: null,
          error: err instanceof Error ? err.message : "Erro ao carregar indicador.",
        };
      }
    }),
  );
  return results;
}
