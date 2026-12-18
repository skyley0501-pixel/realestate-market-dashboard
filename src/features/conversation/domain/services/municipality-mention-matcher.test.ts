import { describe, expect, it } from "vitest";
import { findMentionedMunicipality } from "./municipality-mention-matcher";

const MUNICIPALITIES = [
  { code: "11106", name: "さいたま市南区" },
  { code: "11102", name: "さいたま市北区" },
  { code: "11343", name: "比企郡嵐山町" },
  { code: "12101", name: "千葉市中央区" },
  { code: "13102", name: "中央区" },
  { code: "13113", name: "渋谷区" },
  { code: "13206", name: "府中市" },
  { code: "14103", name: "横浜市西区" },
  { code: "14109", name: "横浜市港北区" },
  { code: "14105", name: "横浜市南区" },
  { code: "14152", name: "相模原市中央区" },
];

const find = (message: string) => findMentionedMunicipality(message, MUNICIPALITIES)?.name ?? null;

describe("findMentionedMunicipality", () => {
  it("正式名称で言及された市区町村を返す", () => {
    expect(find("渋谷区の相場を教えて")).toBe("渋谷区");
    expect(find("横浜市港北区はどう？")).toBe("横浜市港北区");
  });

  it("政令市名・郡名を省いた呼び方でも照合する", () => {
    expect(find("港北区で中古マンションを探したい")).toBe("横浜市港北区");
    expect(find("嵐山町の地価は？")).toBe("比企郡嵐山町");
  });

  it("末尾の市区町村を省いた呼び方でも照合する", () => {
    expect(find("渋谷あたりの相場は")).toBe("渋谷区");
    expect(find("府中の価格動向")).toBe("府中市");
  });

  it("省略形が複数に該当する場合は、その名前を正式名称に持つ市区町村を優先する", () => {
    expect(find("中央区の相場")).toBe("中央区");
    expect(find("千葉市中央区の相場")).toBe("千葉市中央区");
  });

  it("省略形が複数に該当し正式名称にも無い場合は曖昧なため特定しない", () => {
    expect(find("南区の相場")).toBeNull();
  });

  it("1文字の語幹では照合しない", () => {
    expect(find("北の方の物件")).toBeNull();
  });

  it("市区町村に言及していなければnullを返す", () => {
    expect(find("住宅ローン金利の見通しは？")).toBeNull();
  });
});
