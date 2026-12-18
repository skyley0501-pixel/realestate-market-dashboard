// 日銀の政策金利（無担保コールレート翌日物誘導目標）の改定履歴を投入する初期シードスクリプト。
// 実行例: npm run seed:policy-rates
//
// 政策金利は金融政策決定会合の都度にしか変わらないため自動取得はせず、
// 会合で改定があった際は本ファイルに1レコード（公表文書URL含む）追記して再実行する運用とする（冪等・upsert）。
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.ts";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

// レンジ表記（例: 0〜0.1%）は上限値をrate_percentとして記録する
// sourceUrlは日銀「金融市場調節方針の変更について」等の公表文書（会合当日に公表されるPDF）
const POLICY_RATE_HISTORY: { effectiveDate: string; ratePercent: number; note: string; sourceUrl: string }[] = [
  {
    effectiveDate: "2024-03-19",
    ratePercent: 0.1,
    note: "マイナス金利政策解除",
    sourceUrl: "https://www.boj.or.jp/mopo/mpmdeci/mpr_2024/k240319a.pdf",
  },
  {
    effectiveDate: "2024-07-31",
    ratePercent: 0.25,
    note: "2024年7月 金融政策決定会合",
    sourceUrl: "https://www.boj.or.jp/mopo/mpmdeci/mpr_2024/k240731a.pdf",
  },
  {
    effectiveDate: "2025-01-24",
    ratePercent: 0.5,
    note: "2025年1月 金融政策決定会合",
    sourceUrl: "https://www.boj.or.jp/mopo/mpmdeci/mpr_2025/k250124a.pdf",
  },
  {
    effectiveDate: "2025-12-19",
    ratePercent: 0.75,
    note: "2025年12月 金融政策決定会合",
    sourceUrl: "https://www.boj.or.jp/mopo/mpmdeci/mpr_2025/k251219a.pdf",
  },
  {
    effectiveDate: "2026-06-16",
    ratePercent: 1.0,
    note: "2026年6月 金融政策決定会合",
    sourceUrl: "https://www.boj.or.jp/mopo/mpmdeci/mpr_2026/k260616a.pdf",
  },
  {
    effectiveDate: "2026-09-18",
    ratePercent: 1.25,
    note: "2026年9月 金融政策決定会合",
    sourceUrl: "https://www.boj.or.jp/mopo/mpmdeci/mpr_2026/k260918a.pdf",
  },
  {
    effectiveDate: "2026-12-18",
    ratePercent: 1.5,
    note: "2026年12月 金融政策決定会合",
    sourceUrl: "https://www.boj.or.jp/mopo/mpmdeci/mpr_2026/k261218a.pdf",
  },
];

async function main() {
  for (const record of POLICY_RATE_HISTORY) {
    const effectiveDate = new Date(`${record.effectiveDate}T00:00:00Z`);
    await prisma.policyRate.upsert({
      where: { effectiveDate },
      create: { effectiveDate, ratePercent: record.ratePercent, note: record.note, sourceUrl: record.sourceUrl },
      update: { ratePercent: record.ratePercent, note: record.note, sourceUrl: record.sourceUrl },
    });
  }
  console.log(`政策金利を${POLICY_RATE_HISTORY.length}件投入しました。`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
