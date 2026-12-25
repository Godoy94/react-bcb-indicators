import { useCallback, useEffect, useState } from "react";
import { AlertCircle, BarChart3, Landmark, RefreshCw, Star } from "lucide-react";
import { INDICATORS, PERIOD_OPTIONS, getIndicatorByCode } from "./constants/indicators";
import { fetchBcbSeries, fetchComparisonSnapshots } from "./services/bcbApi";
import { computeStats, formatIndicatorValue } from "./utils/stats";
import { useFavorites } from "./hooks/useFavorites";
import { KpiGrid } from "./components/KpiGrid";
import { SeriesChart } from "./components/SeriesChart";
import { ComparisonPanel } from "./components/ComparisonPanel";
import type { IndicatorCode, IndicatorSnapshot, PeriodOption, SeriesPoint } from "./types/bcb";

export function App() {
  const [selectedCode, setSelectedCode] = useState<IndicatorCode>(432);
  const [period, setPeriod] = useState<PeriodOption>(24);
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  const [points, setPoints] = useState<SeriesPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const [snapshots, setSnapshots] = useState<IndicatorSnapshot[]>([]);
  const [snapshotsLoading, setSnapshotsLoading] = useState(true);
  const [snapshotToken, setSnapshotToken] = useState(0);

  const { favorites, toggleFavorite, isFavorite } = useFavorites();
  const activeMeta = getIndicatorByCode(selectedCode);

  const visibleIndicators = onlyFavorites
    ? INDICATORS.filter((ind) => favorites.includes(ind.code))
    : INDICATORS;

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadSeries() {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchBcbSeries(selectedCode, period, controller.signal);
        if (!active) return;
        setPoints(data);
      } catch (err) {
        if (!active) return;
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(
          err instanceof Error
            ? err.message
            : "Não foi possível carregar os dados do Banco Central.",
        );
        setPoints([]);
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadSeries();
    return () => {
      active = false;
      controller.abort();
    };
  }, [selectedCode, period, reloadToken]);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadSnapshots() {
      setSnapshotsLoading(true);
      try {
        const result = await fetchComparisonSnapshots(INDICATORS, controller.signal);
        if (!active) return;
        setSnapshots(result);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
      } finally {
        if (active) setSnapshotsLoading(false);
      }
    }

    void loadSnapshots();
    return () => {
      active = false;
      controller.abort();
    };
  }, [snapshotToken]);

  const handleRetry = useCallback(() => {
    setReloadToken((n) => n + 1);
  }, []);

  const handleRefreshSnapshots = useCallback(() => {
    setSnapshotToken((n) => n + 1);
  }, []);

  const stats = computeStats(points);

  return (
    <div className="app-shell">
      <header className="top-header">
        <div className="header-brand">
          <div className="brand-icon" aria-hidden="true">
            <Landmark size={24} />
          </div>
          <div>
            <h1>Indicadores BCB</h1>
            <p className="brand-subtitle">
              Séries macroeconômicas oficiais via API SGS do Banco Central do Brasil
            </p>
          </div>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className={`filter-fav-btn ${onlyFavorites ? "is-active" : ""}`}
            aria-pressed={onlyFavorites}
            onClick={() => setOnlyFavorites((prev) => !prev)}
          >
            <Star size={15} fill={onlyFavorites ? "currentColor" : "none"} aria-hidden="true" />
            Favoritos ({favorites.length})
          </button>
        </div>
      </header>

      <main className="main-content">
        <section className="controls-bar" aria-label="Seleção de indicador e período">
          <div className="indicator-tabs" role="tablist" aria-label="Indicadores econômicos">
            {visibleIndicators.length === 0 ? (
              <p className="empty-favorites-msg">
                Nenhum indicador favoritado. Desative o filtro ou clique na estrela para salvar.
              </p>
            ) : (
              visibleIndicators.map((indicator) => {
                const isSelected = indicator.code === selectedCode;
                const fav = isFavorite(indicator.code);
                return (
                  <div
                    key={indicator.code}
                    className={`indicator-pill ${isSelected ? "is-active" : ""}`}
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      className="pill-main-btn"
                      onClick={() => setSelectedCode(indicator.code)}
                    >
                      <span
                        className="dot"
                        style={{ backgroundColor: indicator.accent }}
                        aria-hidden="true"
                      />
                      <span>{indicator.shortName}</span>
                    </button>
                    <button
                      type="button"
                      className={`pill-fav-btn ${fav ? "is-fav" : ""}`}
                      aria-label={
                        fav
                          ? `Desfavoritar ${indicator.shortName}`
                          : `Favoritar ${indicator.shortName}`
                      }
                      aria-pressed={fav}
                      onClick={() => toggleFavorite(indicator.code)}
                    >
                      <Star size={14} fill={fav ? "currentColor" : "none"} aria-hidden="true" />
                    </button>
                  </div>
                );
              })
            )}
          </div>

          <div className="period-group" role="group" aria-label="Quantidade de pontos">
            <span className="period-label">Janela:</span>
            {PERIOD_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                className={`period-btn ${period === opt ? "is-active" : ""}`}
                aria-pressed={period === opt}
                onClick={() => setPeriod(opt)}
              >
                {opt} pontos
              </button>
            ))}
          </div>
        </section>

        <section className="indicator-banner" aria-label="Detalhes da série selecionada">
          <div>
            <span className="banner-tag">
              <BarChart3 size={14} aria-hidden="true" />
              Série SGS #{activeMeta.code} • {activeMeta.unit}
            </span>
            <p className="banner-desc">{activeMeta.description}</p>
          </div>
          <span className="banner-freq">Frequência: {activeMeta.frequency}</span>
        </section>

        {loading ? (
          <section className="state-card" role="status" aria-live="polite">
            <RefreshCw size={26} className="spin icon-accent" aria-hidden="true" />
            <p>Consultando série {activeMeta.shortName} no Banco Central...</p>
          </section>
        ) : error ? (
          <section className="state-card state-error" role="alert">
            <AlertCircle size={28} aria-hidden="true" />
            <div>
              <h2>Erro ao consultar a API do BCB</h2>
              <p>{error}</p>
            </div>
            <button type="button" className="btn-primary" onClick={handleRetry}>
              <RefreshCw size={15} aria-hidden="true" />
              Tentar novamente
            </button>
          </section>
        ) : !stats ? (
          <section className="state-card" role="status">
            <h2>Nenhum dado encontrado</h2>
            <p>
              A série {activeMeta.name} não retornou registros para o período selecionado.
            </p>
            <button type="button" className="btn-secondary" onClick={handleRetry}>
              Recarregar série
            </button>
          </section>
        ) : (
          <>
            <KpiGrid meta={activeMeta} stats={stats} periodCount={points.length} />

            <section className="chart-card">
              <SeriesChart meta={activeMeta} points={points} />
            </section>

            <section className="table-card" aria-label="Últimas leituras registradas">
              <h2 className="section-title">Últimas leituras ({Math.min(8, points.length)} recentes)</h2>
              <div className="table-scroll">
                <table className="readings-table">
                  <thead>
                    <tr>
                      <th>Data de referência</th>
                      <th>Valor ({activeMeta.unit})</th>
                      <th>Série</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...points]
                      .reverse()
                      .slice(0, 8)
                      .map((pt, idx) => (
                        <tr key={`${pt.dateLabel}-${idx}`}>
                          <td>{pt.dateLabel}</td>
                          <td className="num-cell">{formatIndicatorValue(pt.value, activeMeta)}</td>
                          <td>SGS #{activeMeta.code}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        <ComparisonPanel
          snapshots={snapshots}
          loading={snapshotsLoading}
          activeCode={selectedCode}
          isFavorite={isFavorite}
          onSelect={setSelectedCode}
          onToggleFavorite={toggleFavorite}
          onRefresh={handleRefreshSnapshots}
        />
      </main>

      <footer className="app-footer">
        <p>
          Dados públicos oficiais fornecidos pelo{" "}
          <a
            href="https://dadosabertos.bcb.gov.br/"
            target="_blank"
            rel="noreferrer"
          >
            Banco Central do Brasil (API SGS)
          </a>{" "}
          — sem necessidade de chave de API.
        </p>
      </footer>
    </div>
  );
}

export default App;
