import { RefreshCw, Star } from "lucide-react";
import type { IndicatorCode, IndicatorSnapshot } from "../types/bcb";
import { formatIndicatorValue, formatPercentChange } from "../utils/stats";

interface ComparisonPanelProps {
  snapshots: readonly IndicatorSnapshot[];
  loading: boolean;
  activeCode: IndicatorCode;
  isFavorite: (code: IndicatorCode) => boolean;
  onSelect: (code: IndicatorCode) => void;
  onToggleFavorite: (code: IndicatorCode) => void;
  onRefresh: () => void;
}

export function ComparisonPanel({
  snapshots,
  loading,
  activeCode,
  isFavorite,
  onSelect,
  onToggleFavorite,
  onRefresh,
}: ComparisonPanelProps) {
  return (
    <section className="comparison-panel" aria-label="Comparativo rápido de indicadores">
      <div className="panel-header">
        <div>
          <h2 className="section-title">Comparativo rápido (últimos 12 pontos)</h2>
          <p className="section-subtitle">
            Visão consolidada das 5 principais séries do SGS para consulta instantânea.
          </p>
        </div>
        <button
          type="button"
          className="btn-secondary"
          onClick={onRefresh}
          disabled={loading}
        >
          <RefreshCw size={15} className={loading ? "spin" : ""} aria-hidden="true" />
          Atualizar painel
        </button>
      </div>

      {loading && snapshots.length === 0 ? (
        <div className="comparison-loading" role="status">
          Carregando comparativo das séries do Banco Central...
        </div>
      ) : (
        <div className="comparison-grid">
          {snapshots.map((snap) => {
            const selected = snap.meta.code === activeCode;
            const fav = isFavorite(snap.meta.code);
            return (
              <article
                key={snap.meta.code}
                className={`comparison-card ${selected ? "is-selected" : ""}`}
              >
                <div className="comparison-card-top">
                  <button
                    type="button"
                    className="comparison-select-btn"
                    onClick={() => onSelect(snap.meta.code)}
                  >
                    <span
                      className="dot"
                      style={{ backgroundColor: snap.meta.accent }}
                      aria-hidden="true"
                    />
                    <span className="comparison-name">{snap.meta.shortName}</span>
                    <span className="comparison-code">SGS {snap.meta.code}</span>
                  </button>
                  <button
                    type="button"
                    className={`icon-btn ${fav ? "is-fav" : ""}`}
                    aria-label={
                      fav
                        ? `Remover ${snap.meta.shortName} dos favoritos`
                        : `Favoritar ${snap.meta.shortName}`
                    }
                    aria-pressed={fav}
                    onClick={() => onToggleFavorite(snap.meta.code)}
                  >
                    <Star size={16} fill={fav ? "currentColor" : "none"} aria-hidden="true" />
                  </button>
                </div>

                {snap.error ? (
                  <p className="comparison-error">{snap.error}</p>
                ) : snap.stats ? (
                  <>
                    <div className="comparison-metric">
                      <strong>{formatIndicatorValue(snap.stats.latest.value, snap.meta)}</strong>
                      <span className="comparison-date">{snap.stats.latest.dateLabel}</span>
                    </div>
                    <div className="comparison-meta-row">
                      <span>Média: {formatIndicatorValue(snap.stats.average, snap.meta)}</span>
                      <span
                        className={
                          snap.stats.deltaAbs > 0
                            ? "badge-up"
                            : snap.stats.deltaAbs < 0
                              ? "badge-down"
                              : "badge-flat"
                        }
                      >
                        {formatPercentChange(snap.stats.deltaPct)}
                      </span>
                    </div>
                  </>
                ) : (
                  <p className="comparison-empty">Sem dados recentes.</p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
