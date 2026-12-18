import type { JgbYieldDto, PolicyRateDto } from "./interest-rate-trend.mapper";

export interface InterestRateChartSeries {
  labels: string[]; // YYYY-MM-DD
  jgbYieldSeries: (number | null)[];
  policyRateSeries: (number | null)[];
}

// 日付軸は国債の営業日だけでは足りない。国債CSVは月次公表のため、直近の政策金利改定日が
// 国債データの最終日より後になり、軸の外に落ちて描画されないことがある。
// そのため改定日も軸に加え、国債の値が無い日はnull（線はspanGapsでつなぐ）とする。
export function buildInterestRateChartSeries(
  jgbYields: JgbYieldDto[],
  policyRates: PolicyRateDto[],
): InterestRateChartSeries {
  const firstJgbDate = jgbYields[0]?.date;
  const yieldByDate = new Map(jgbYields.map((y) => [y.date, y.tenYearRate]));

  // 国債の表示期間より前の改定日まで軸に入れると、グラフ左側が政策金利だけの区間になるため除外する
  const policyDates = policyRates
    .map((p) => p.effectiveDate)
    .filter((date) => firstJgbDate === undefined || date >= firstJgbDate);
  const labels = [...new Set([...yieldByDate.keys(), ...policyDates])].sort();

  // 政策金利は改定日のみのデータのため、「その日時点で最後に適用されていた値」を前方補間して階段状にする
  const sortedRates = [...policyRates].sort((a, b) => a.effectiveDate.localeCompare(b.effectiveDate));
  const policyRateSeries = labels.map((date) => {
    let current: number | null = null;
    for (const rate of sortedRates) {
      if (rate.effectiveDate > date) break;
      current = rate.ratePercent;
    }
    return current;
  });

  return {
    labels,
    jgbYieldSeries: labels.map((date) => yieldByDate.get(date) ?? null),
    policyRateSeries,
  };
}
