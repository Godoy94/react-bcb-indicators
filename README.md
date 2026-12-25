# Indicadores BCB

Painel interativo de séries macroeconômicas brasileiras desenvolvido em **React 19.3.1** e **TypeScript**, consumindo em tempo real a **API pública do Sistema Gerenciador de Séries Temporais (SGS) do Banco Central do Brasil** — sem necessidade de chave de API ou credenciais.

![Captura de tela do Indicadores BCB](docs/screenshot.png)

## Funcionalidades

- **Séries oficiais do BCB (SGS)**: Taxa Selic Meta (`432`), IPCA mensal (`433`), CDI (`12`), IGP-M (`189`) e Dólar PTAX venda (`1`).
- **Seletor de janela temporal**: alterne entre **12**, **24** ou **60 pontos** (com uso automático de `ultimos/{n}` e janela por datas para séries acima do limite de 20 registros).
- **Cartões de KPI**: último valor, mínima, máxima e variação absoluta/percentual no período.
- **Gráfico SVG interativo e acessível**: linha e área com inspeção por mouse, clique ou teclado (`Tab`/`Enter`).
- **Comparativo rápido**: visão consolidada das 5 séries com atualização sob demanda.
- **Favoritos persistidos**: marque seus indicadores preferidos e filtre rapidamente (salvo em `localStorage`).
- **Tratamento completo de estados**: carregamento, erro com botão de nova tentativa e estado vazio.

## API Pública Consumida

- **Banco Central do Brasil — API SGS (Dados Abertos)**:
  - `https://api.bcb.gov.br/dados/serie/bcdata.sgs.{serie}/dados/ultimos/{n}?formato=json`
  - `https://api.bcb.gov.br/dados/serie/bcdata.sgs.{serie}/dados?formato=json&dataInicial={dd/mm/aaaa}&dataFinal={dd/mm/aaaa}`

## Stack

- **React 19.3.1** + **TypeScript (strict)**
- **Vite 8** + **Lucide React**
- **Oxlint** (`--deny-warnings`)
- **Vitest 5** + **Testing Library** + **jsdom** (33 testes unitários e de componente com `fetch` mockado)
- **GitHub Actions CI** em Node.js 22

## Estrutura de Pastas

```text
src/
├── components/      # KpiGrid, SeriesChart e ComparisonPanel
├── constants/       # Metadados das séries SGS do Banco Central
├── hooks/           # useFavorites (persistência em localStorage)
├── services/        # Cliente HTTP da API SGS do BCB
├── types/           # Tipagens TypeScript das séries e estatísticas
├── utils/           # Cálculos de KPIs e formatação pt-BR
├── App.tsx          # Orquestração do dashboard
└── main.tsx         # Ponto de entrada
```

## Como Executar

```bash
# Instalar dependências
npm install

# Ambiente de desenvolvimento
npm run dev

# Lint
npm run lint

# Testes unitários e de componente
npm test

# Build de produção
npm run build
```
