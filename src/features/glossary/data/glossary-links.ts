import type { GlossaryLink } from "../domain/glossary-term";

const law = (name: string, lawId: string): GlossaryLink => ({
  label: `${name}（e-Gov法令検索）`,
  href: `https://laws.e-gov.go.jp/law/${lawId}`,
});

// 根拠法令はe-Gov法令検索の条文ページ（最新の改正が反映される）にリンクする
export const LAW = {
  takken: law("宅地建物取引業法", "327AC1000000176"),
  takkenRule: law("宅地建物取引業法施行規則", "332M50004000012"),
  civil: law("民法", "129AC0000000089"),
  landLease: law("借地借家法", "403AC0000000090"),
  rentalManagement: law("賃貸住宅の管理業務等の適正化に関する法律", "502AC0000000060"),
  buildingStandards: law("建築基準法", "325AC0000000201"),
  cityPlanning: law("都市計画法", "343AC0000000100"),
  registration: law("不動産登記法", "416AC0000000123"),
  condominium: law("建物の区分所有等に関する法律", "337AC0000000069"),
  housingQuality: law("住宅の品質確保の促進等に関する法律", "411AC0000000081"),
  productiveGreen: law("生産緑地法", "349AC0000000068"),
  vacantHouse: law("空家等対策の推進に関する特別措置法", "426AC1000000127"),
  localTax: law("地方税法", "325AC0000000226"),
  landPrice: law("地価公示法", "344AC0000000049"),
  landToTreasury: law("相続等により取得した土地所有権の国庫への帰属に関する法律", "503AC0000000025"),
} as const satisfies Record<string, GlossaryLink>;

export const PAGE = {
  transactions: { label: "取引検索（実際の成約価格で相場を確かめる）", href: "/transactions" },
  reinsReport: { label: "首都圏中古住宅市場レポート（成約件数・在庫件数）", href: "/reins-report" },
  map: { label: "マーケットマップ（ハザード情報）", href: "/map" },
  rates: { label: "金利動向（政策金利・国債利回りの推移）", href: "/rates" },
  condoMarket: { label: "マンション市場動向", href: "/condo-market" },
  areas: { label: "エリアランキング（地域ごとの価格）", href: "/areas" },
} as const satisfies Record<string, GlossaryLink>;
