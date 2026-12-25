import type { IndicatorMeta, PeriodOption } from "../types/bcb";

export const INDICATORS: readonly IndicatorMeta[] = [
  {
    code: 432,
    id: "selic",
    name: "Taxa Selic (Meta)",
    shortName: "Selic",
    unit: "% a.a.",
    frequency: "Diária",
    description: "Taxa básica de juros definida pelo Copom do Banco Central.",
    accent: "#0f766e",
    decimals: 2,
    suffix: "%",
  },
  {
    code: 433,
    id: "ipca",
    name: "IPCA (Variação Mensal)",
    shortName: "IPCA",
    unit: "% mês",
    frequency: "Mensal",
    description: "Índice oficial de inflação ao consumidor amplo (IBGE/BCB).",
    accent: "#b45309",
    decimals: 2,
    suffix: "%",
  },
  {
    code: 12,
    id: "cdi",
    name: "Taxa CDI",
    shortName: "CDI",
    unit: "% dia",
    frequency: "Diária",
    description: "Taxa média das operações interbancárias de curtíssimo prazo.",
    accent: "#1d4ed8",
    decimals: 4,
    suffix: "%",
  },
  {
    code: 189,
    id: "igpm",
    name: "IGP-M (Variação Mensal)",
    shortName: "IGP-M",
    unit: "% mês",
    frequency: "Mensal",
    description: "Índice Geral de Preços do Mercado utilizado em contratos e aluguéis.",
    accent: "#7c3aed",
    decimals: 2,
    suffix: "%",
  },
  {
    code: 1,
    id: "ptax",
    name: "Dólar PTAX (Venda)",
    shortName: "Dólar PTAX",
    unit: "R$",
    frequency: "Diária",
    description: "Taxa de câmbio de referência do dólar americano divulgada pelo BCB.",
    accent: "#047857",
    decimals: 4,
    prefix: "R$ ",
  },
] as const;

export const PERIOD_OPTIONS: readonly PeriodOption[] = [12, 24, 60] as const;

export function getIndicatorByCode(code: number): IndicatorMeta {
  return INDICATORS.find((item) => item.code === code) ?? INDICATORS[0];
}
