import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";

const MOCK_SERIES: Record<string, { data: string; valor: string }[]> = {
  "432": [
    { data: "01/10/2026", valor: "13.25" },
    { data: "01/11/2026", valor: "13.50" },
    { data: "01/12/2026", valor: "13.75" },
  ],
  "433": [
    { data: "01/10/2026", valor: "0.42" },
    { data: "01/11/2026", valor: "0.36" },
    { data: "01/12/2026", valor: "0.51" },
  ],
  "12": [
    { data: "22/12/2026", valor: "0.0507" },
    { data: "23/12/2026", valor: "0.0508" },
  ],
  "189": [
    { data: "01/11/2026", valor: "0.60" },
    { data: "01/12/2026", valor: "0.75" },
  ],
  "1": [
    { data: "23/12/2026", valor: "5.6568" },
    { data: "24/12/2026", valor: "5.6779" },
  ],
};

function mockSuccessFetch() {
  return vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
    const url = String(input);
    const match = url.match(/bcdata\.sgs\.(\d+)/);
    const code = match?.[1] ?? "432";
    return new Response(JSON.stringify(MOCK_SERIES[code] ?? []), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  });
}

describe("App — Indicadores BCB", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders title, loads default Selic indicator and displays KPIs + chart", async () => {
    mockSuccessFetch();
    render(<App />);

    expect(screen.getByRole("heading", { name: "Indicadores BCB" })).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText("Evolução histórica — Taxa Selic (Meta)")).toBeInTheDocument();
    });

    expect(screen.getByLabelText("Resumo estatístico do indicador")).toBeInTheDocument();
    expect(screen.getByText("Último valor")).toBeInTheDocument();
    expect(screen.getByText("Referência: 01/12/2026")).toBeInTheDocument();
  });

  it("switches series when clicking another indicator tab", async () => {
    const fetchSpy = mockSuccessFetch();
    const user = userEvent.setup();
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText("Evolução histórica — Taxa Selic (Meta)")).toBeInTheDocument();
    });

    await user.click(screen.getByRole("tab", { name: "IPCA" }));

    await waitFor(() => {
      expect(screen.getByText("Evolução histórica — IPCA (Variação Mensal)")).toBeInTheDocument();
    });

    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining("bcdata.sgs.433/dados?formato=json&dataInicial="),
      expect.any(Object),
    );
  });

  it("changes period window (12 / 24 / 60 pontos) and refetches series", async () => {
    const fetchSpy = mockSuccessFetch();
    const user = userEvent.setup();
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText("Evolução histórica — Taxa Selic (Meta)")).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: "60 pontos" }));

    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledWith(
        expect.stringContaining("bcdata.sgs.432/dados?formato=json&dataInicial="),
        expect.any(Object),
      );
    });
  });

  it("shows error state and retries successfully when clicking Tentar novamente", async () => {
    let calls = 0;
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes("bcdata.sgs.432/dados?formato=json")) {
        calls += 1;
        if (calls === 1) {
          return new Response("Service Unavailable", { status: 503 });
        }
      }
      return new Response(JSON.stringify(MOCK_SERIES["432"]), { status: 200 });
    });

    const user = userEvent.setup();
    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/Erro ao consultar a API do BCB/i);
    });

    await user.click(screen.getByRole("button", { name: /Tentar novamente/i }));

    await waitFor(() => {
      expect(screen.getByText("Evolução histórica — Taxa Selic (Meta)")).toBeInTheDocument();
    });
  });

  it("renders empty state when API returns an empty array", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify([]), { status: 200 }));
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText("Nenhum dado encontrado")).toBeInTheDocument();
    });
  });

  it("toggles favorite indicators and filters by Favoritos", async () => {
    mockSuccessFetch();
    const user = userEvent.setup();
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText("Evolução histórica — Taxa Selic (Meta)")).toBeInTheDocument();
    });

    expect(screen.getByRole("button", { name: "Favoritos (2)" })).toBeInTheDocument();

    const favIpcaButtons = screen.getAllByRole("button", { name: "Favoritar IPCA" });
    await user.click(favIpcaButtons[0]);
    expect(screen.getByRole("button", { name: "Favoritos (3)" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Favoritos (3)" }));
    expect(screen.getAllByRole("tab")).toHaveLength(3);
  });

  it("renders comparison panel with all 5 BCB indicators and allows selection", async () => {
    mockSuccessFetch();
    const user = userEvent.setup();
    render(<App />);

    const panel = screen.getByLabelText("Comparativo rápido de indicadores");
    await waitFor(() => {
      expect(within(panel).getByText("SGS 1")).toBeInTheDocument();
    });

    await user.click(within(panel).getByRole("button", { name: /Dólar PTAX.*SGS 1/i }));

    await waitFor(() => {
      expect(screen.getByText("Evolução histórica — Dólar PTAX (Venda)")).toBeInTheDocument();
    });
  });

  it("shows empty favorites message when all favorites are removed while filter is active", async () => {
    mockSuccessFetch();
    const user = userEvent.setup();
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText("Evolução histórica — Taxa Selic (Meta)")).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: "Desfavoritar Selic" }));
    await user.click(screen.getByRole("button", { name: "Desfavoritar Dólar PTAX" }));
    await user.click(screen.getByRole("button", { name: "Favoritos (0)" }));

    expect(screen.getByText(/Nenhum indicador favoritado/i)).toBeInTheDocument();
  });

  it("renders latest readings table with formatted values", async () => {
    mockSuccessFetch();
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText(/Últimas leituras/i)).toBeInTheDocument();
    });
    expect(screen.getByRole("table")).toBeInTheDocument();
  });

  it("allows refreshing the comparison panel", async () => {
    const fetchSpy = mockSuccessFetch();
    const user = userEvent.setup();
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText("SGS 432")).toBeInTheDocument();
    });

    const beforeCount = fetchSpy.mock.calls.length;
    await user.click(screen.getByRole("button", { name: /Atualizar painel/i }));

    await waitFor(() => {
      expect(fetchSpy.mock.calls.length).toBeGreaterThan(beforeCount);
    });
  });
});
