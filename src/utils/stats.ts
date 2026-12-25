import type { IndicatorMeta, SeriesPoint, SeriesStats } from "../types/bcb";

export function computeStats(points: readonly SeriesPoint[]): SeriesStats | null {
  if (points.length === 0) return null;

  const latest = points[points.length - 1];
  const previous = points.length > 1 ? points[points.length - 2] : null;
  const first = points[0];

  let min = points[0];
  let max = points[0];
  let sum = 0;

  for (const point of points) {
    if (point.value < min.value) min = point;
    if (point.value > max.value) max = point;
    sum += point.value;
  }

  const deltaAbs = latest.value - first.value;
  const deltaPct = first.value !== 0 ? (deltaAbs / Math.abs(first.value)) * 100 : null;

  return {
    latest,
    previous,
    min,
    max,
    average: sum / points.length,
    deltaAbs,
    deltaPct,
  };
}

export function formatIndicatorValue(value: number, meta: IndicatorMeta): string {
  const formatted = new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: meta.decimals,
    maximumFractionDigits: meta.decimals,
  }).format(value);
  return `${meta.prefix ?? ""}${formatted}${meta.suffix ?? ""}`;
}

export function formatSignedDelta(deltaAbs: number, meta: IndicatorMeta): string {
  const sign = deltaAbs > 0 ? "+" : deltaAbs < 0 ? "-" : "";
  const absFormatted = new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: meta.decimals,
    maximumFractionDigits: meta.decimals,
  }).format(Math.abs(deltaAbs));

  if (meta.prefix) {
    return `${sign}${meta.prefix}${absFormatted}`;
  }
  const unitSuffix = meta.suffix === "%" ? " p.p." : "";
  return `${sign}${absFormatted}${unitSuffix}`;
}

export function formatPercentChange(deltaPct: number | null): string {
  if (deltaPct === null || !Number.isFinite(deltaPct)) return "—";
  const sign = deltaPct > 0 ? "+" : deltaPct < 0 ? "-" : "";
  const formatted = new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(deltaPct));
  return `${sign}${formatted}%`;
}
