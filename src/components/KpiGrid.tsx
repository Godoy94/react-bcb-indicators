import { ArrowDownRight, ArrowUpRight, Minus, TrendingDown, TrendingUp } from "lucide-react";
import type { IndicatorMeta, SeriesStats } from "../types/bcb";
import { formatIndicatorValue, formatPercentChange, formatSignedDelta } from "../utils/stats";

interface KpiGridProps {
  meta: IndicatorMeta;
  stats: SeriesStats;
  periodCount: number;
}

export function KpiGrid({ meta, stats, periodCount }: KpiGridProps) {
  const trendClass =
    stats.deltaAbs > 0 ? "kpi-trend up" : stats.deltaAbs < 0 ? "kpi-trend down" : "kpi-trend flat";

  return (
    <section className="kpi-grid" aria-label="Resumo estatístico do indicador">
      <article className="kpi-card kpi-primary">
        <span className="kpi-label">Último valor</span>
        <strong className="kpi-value">{formatIndicatorValue(stats.latest.value, meta)}</strong>
        <span className="kpi-sub">Referência: {stats.latest.dateLabel}</span>
      </article>

      <article className="kpi-card">
        <span className="kpi-label">Mínima ({periodCount} pts)</span>
        <strong className="kpi-value">
          <TrendingDown size={18} aria-hidden="true" className="icon-muted" />
          {formatIndicatorValue(stats.min.value, meta)}
        </strong>
        <span className="kpi-sub">Em {stats.min.dateLabel}</span>
      </article>

      <article className="kpi-card">
        <span className="kpi-label">Máxima ({periodCount} pts)</span>
        <strong className="kpi-value">
          <TrendingUp size={18} aria-hidden="true" className="icon-muted" />
          {formatIndicatorValue(stats.max.value, meta)}
        </strong>
        <span className="kpi-sub">Em {stats.max.dateLabel}</span>
      </article>

      <article className="kpi-card">
        <span className="kpi-label">Variação no período</span>
        <strong className={trendClass}>
          {stats.deltaAbs > 0 ? (
            <ArrowUpRight size={18} aria-hidden="true" />
          ) : stats.deltaAbs < 0 ? (
            <ArrowDownRight size={18} aria-hidden="true" />
          ) : (
            <Minus size={18} aria-hidden="true" />
          )}
          {formatSignedDelta(stats.deltaAbs, meta)}
        </strong>
        <span className="kpi-sub">Relativa: {formatPercentChange(stats.deltaPct)}</span>
      </article>
    </section>
  );
}
