export type IndicatorCode = 432 | 433 | 12 | 189 | 1;

export type PeriodOption = 12 | 24 | 60;

export interface IndicatorMeta {
  code: IndicatorCode;
  id: string;
  name: string;
  shortName: string;
  unit: string;
  frequency: string;
  description: string;
  accent: string;
  decimals: number;
  prefix?: string;
  suffix?: string;
}

export interface RawBcbPoint {
  data: string;
  valor: string;
}

export interface SeriesPoint {
  dateLabel: string;
  isoDate: string;
  value: number;
}

export interface SeriesStats {
  latest: SeriesPoint;
  previous: SeriesPoint | null;
  min: SeriesPoint;
  max: SeriesPoint;
  average: number;
  deltaAbs: number;
  deltaPct: number | null;
}

export interface IndicatorSnapshot {
  meta: IndicatorMeta;
  points: SeriesPoint[];
  stats: SeriesStats | null;
  error?: string;
}
