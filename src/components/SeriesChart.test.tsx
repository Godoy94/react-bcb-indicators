import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { SeriesChart } from "./SeriesChart";
import { getIndicatorByCode } from "../constants/indicators";

const samplePoints = [
  { dateLabel: "01/10/2026", isoDate: "2026-10-01", value: 13.25 },
  { dateLabel: "01/11/2026", isoDate: "2026-11-01", value: 13.5 },
  { dateLabel: "01/12/2026", isoDate: "2026-12-01", value: 13.75 },
];

describe("SeriesChart", () => {
  it("renders empty status when there are no points", () => {
    render(<SeriesChart meta={getIndicatorByCode(432)} points={[]} />);
    expect(screen.getByRole("status")).toHaveTextContent(/nenhum ponto disponível/i);
  });

  it("renders accessible SVG chart with latest value inspected by default", () => {
    render(<SeriesChart meta={getIndicatorByCode(432)} points={samplePoints} />);
    expect(screen.getByRole("img", { name: /Gráfico de evolução de Taxa Selic/i })).toBeInTheDocument();
    expect(screen.getAllByText("13,75%").length).toBeGreaterThan(0);
  });

  it("updates inspector when clicking a data point", async () => {
    const user = userEvent.setup();
    render(<SeriesChart meta={getIndicatorByCode(432)} points={samplePoints} />);
    const firstDot = screen.getByRole("button", { name: "01/10/2026: 13,25%" });
    await user.click(firstDot);
    expect(screen.getByText("01/10/2026", { selector: ".inspector-date" })).toBeInTheDocument();
  });

  it("supports keyboard activation on chart points", async () => {
    const user = userEvent.setup();
    render(<SeriesChart meta={getIndicatorByCode(432)} points={samplePoints} />);
    const secondDot = screen.getByRole("button", { name: "01/11/2026: 13,50%" });
    secondDot.focus();
    await user.keyboard("{Enter}");
    expect(screen.getByText("01/11/2026", { selector: ".inspector-date" })).toBeInTheDocument();
  });
});
