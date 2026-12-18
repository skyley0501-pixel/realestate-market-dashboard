import { describe, expect, it } from "vitest";
import { buildInterestRateChartSeries } from "./interest-rate-chart-series";

const rate = (effectiveDate: string, ratePercent: number) => ({ effectiveDate, ratePercent, note: null, sourceUrl: null });

describe("buildInterestRateChartSeries", () => {
  it("国債データの最終日より後の政策金利改定日も軸に含め、改定後の値を描画する", () => {
    const series = buildInterestRateChartSeries(
      [
        { date: "2026-11-27", tenYearRate: 2.7 },
        { date: "2026-11-30", tenYearRate: 2.71 },
      ],
      [rate("2026-09-18", 1.25), rate("2026-12-18", 1.5)],
    );

    expect(series.labels).toEqual(["2026-11-27", "2026-11-30", "2026-12-18"]);
    expect(series.jgbYieldSeries).toEqual([2.7, 2.71, null]);
    expect(series.policyRateSeries).toEqual([1.25, 1.25, 1.5]);
  });

  it("国債の表示期間より前の改定日は軸に入れず、前方補間の起点としてのみ使う", () => {
    const series = buildInterestRateChartSeries(
      [{ date: "2025-01-06", tenYearRate: 1.1 }],
      [rate("2024-07-31", 0.25), rate("2024-03-19", 0.1)],
    );

    expect(series.labels).toEqual(["2025-01-06"]);
    expect(series.policyRateSeries).toEqual([0.25]);
  });

  it("適用中の政策金利が無い日はnullになる", () => {
    const series = buildInterestRateChartSeries([{ date: "2024-01-04", tenYearRate: 0.6 }], [rate("2024-03-19", 0.1)]);

    expect(series.labels).toEqual(["2024-01-04", "2024-03-19"]);
    expect(series.policyRateSeries).toEqual([null, 0.1]);
  });
});
