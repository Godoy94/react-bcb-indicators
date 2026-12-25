import { useState } from "react";
import type { IndicatorMeta, SeriesPoint } from "../types/bcb";
import { formatIndicatorValue } from "../utils/stats";

interface SeriesChartProps {
  meta: IndicatorMeta;
  points: readonly SeriesPoint[];
}

const CHART_WIDTH = 860;
const CHART_HEIGHT = 310;
const PAD_LEFT = 68;
const PAD_RIGHT = 46;
const PAD_TOP = 24;
const PAD_BOTTOM = 42;

export function SeriesChart({ meta, points }: SeriesChartProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  if (points.length === 0) {
    return (
      <div className="chart-empty" role="status">
        Nenhum ponto disponível para traçar o gráfico.
      </div>
    );
  }

  const activeIndex =
    selectedIndex !== null && selectedIndex < points.length ? selectedIndex : points.length - 1;
  const activePoint = points[activeIndex];

  const values = points.map((p) => p.value);
  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);
  const span = rawMax - rawMin;
  const yMin = span === 0 ? rawMin - 1 : rawMin - span * 0.12;
  const yMax = span === 0 ? rawMax + 1 : rawMax + span * 0.12;

  const plotWidth = CHART_WIDTH - PAD_LEFT - PAD_RIGHT;
  const plotHeight = CHART_HEIGHT - PAD_TOP - PAD_BOTTOM;

  const coords = points.map((point, idx) => {
    const x =
      points.length === 1
        ? PAD_LEFT + plotWidth / 2
        : PAD_LEFT + (idx / (points.length - 1)) * plotWidth;
    const y = PAD_TOP + ((yMax - point.value) / (yMax - yMin)) * plotHeight;
    return { x, y, point };
  });

  const linePath = coords
    .map((c, idx) => `${idx === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(" ");

  const baselineY = PAD_TOP + plotHeight;
  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${baselineY.toFixed(1)} L ${coords[0].x.toFixed(1)} ${baselineY.toFixed(1)} Z`;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => {
    const value = yMax - ratio * (yMax - yMin);
    const y = PAD_TOP + ratio * plotHeight;
    return { value, y };
  });

  const xTickIndices = Array.from(
    new Set([
      0,
      Math.floor((points.length - 1) * 0.33),
      Math.floor((points.length - 1) * 0.66),
      points.length - 1,
    ]),
  ).filter((idx) => idx >= 0 && idx < points.length);

  const activeCoord = coords[activeIndex];
  const gradientId = `area-grad-${meta.code}`;

  return (
    <div className="chart-wrapper">
      <div className="chart-header">
        <div>
          <h2 className="section-title">
            Evolução histórica — {meta.name}
          </h2>
          <p className="section-subtitle">
            Série SGS #{meta.code} • Frequência {meta.frequency.toLowerCase()} • Passe o cursor ou clique nos pontos para inspecionar
          </p>
        </div>
        <div className="chart-inspector" aria-live="polite">
          <span className="inspector-date">{activePoint.dateLabel}</span>
          <strong className="inspector-value" style={{ color: meta.accent }}>
            {formatIndicatorValue(activePoint.value, meta)}
          </strong>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
        className="series-svg"
        role="img"
        aria-label={`Gráfico de evolução de ${meta.name} com ${points.length} pontos`}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={meta.accent} stopOpacity="0.28" />
            <stop offset="100%" stopColor={meta.accent} stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {yTicks.map((tick, idx) => (
          <g key={idx}>
            <line
              x1={PAD_LEFT}
              y1={tick.y}
              x2={CHART_WIDTH - PAD_RIGHT}
              y2={tick.y}
              stroke="#e2e8f0"
              strokeDasharray="4 4"
            />
            <text
              x={PAD_LEFT - 10}
              y={tick.y + 4}
              textAnchor="end"
              className="chart-axis-text"
            >
              {formatIndicatorValue(tick.value, meta)}
            </text>
          </g>
        ))}

        <path d={areaPath} fill={`url(#${gradientId})`} />
        <path
          d={linePath}
          fill="none"
          stroke={meta.accent}
          strokeWidth="2.8"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        <line
          x1={activeCoord.x}
          y1={PAD_TOP}
          x2={activeCoord.x}
          y2={baselineY}
          stroke={meta.accent}
          strokeOpacity="0.35"
          strokeDasharray="3 3"
        />

        {coords.map((c, idx) => {
          const isActive = idx === activeIndex;
          return (
            <circle
              key={`${c.point.dateLabel}-${idx}`}
              cx={c.x}
              cy={c.y}
              r={isActive ? 6 : points.length > 30 ? 3 : 4}
              fill={isActive ? "#ffffff" : meta.accent}
              stroke={meta.accent}
              strokeWidth={isActive ? 3 : 1.5}
              tabIndex={0}
              role="button"
              aria-label={`${c.point.dateLabel}: ${formatIndicatorValue(c.point.value, meta)}`}
              className="chart-point"
              onMouseEnter={() => setSelectedIndex(idx)}
              onFocus={() => setSelectedIndex(idx)}
              onClick={() => setSelectedIndex(idx)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setSelectedIndex(idx);
                }
              }}
            />
          );
        })}

        {xTickIndices.map((idx) => (
          <text
            key={idx}
            x={coords[idx].x}
            y={CHART_HEIGHT - 12}
            textAnchor="middle"
            className="chart-axis-text"
          >
            {points[idx].dateLabel}
          </text>
        ))}
      </svg>
    </div>
  );
}
