import { describe, expect, it } from "vitest";
import { findGlossaryTerm, GLOSSARY_CATEGORIES, GLOSSARY_TERMS } from "./glossary-terms";

// go.jp（官公庁・独立行政法人）に加え、住宅金融支援機構のフラット35サイトと全国銀行協会を許可する
const OFFICIAL_HOST = /^https:\/\/(([a-z0-9-]+\.)+go\.jp|www\.flat35\.com|www\.zenginkyo\.or\.jp)\//;

describe("GLOSSARY_TERMS", () => {
  it("slugはURLに使える英小文字・数字・ハイフンのみで、重複しない", () => {
    const slugs = GLOSSARY_TERMS.map((term) => term.slug);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9-]+$/);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("分野のidが重複せず、どの分野にも用語がある", () => {
    const ids = GLOSSARY_CATEGORIES.map((category) => category.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const category of GLOSSARY_CATEGORIES) expect(category.terms.length, category.label).toBeGreaterThan(0);
  });

  it("用語名が重複せず、読みがなに漢字・カタカナを含まない", () => {
    const names = GLOSSARY_TERMS.map((term) => term.term);
    expect(new Set(names).size).toBe(names.length);
    for (const term of GLOSSARY_TERMS) expect(term.reading, term.term).toMatch(/^[ぁ-んー・]+$/);
  });

  it("すべての用語に、意味・現在の制度・根拠となる公的資料がある", () => {
    for (const term of GLOSSARY_TERMS) {
      expect(term.meaning.length, term.term).toBeGreaterThan(0);
      expect(term.currentRules.length, term.term).toBeGreaterThan(0);
      expect(term.sources.length, term.term).toBeGreaterThan(0);
    }
  });

  it("出典は外部の公的サイト、関連ページはサイト内のパスを指す", () => {
    for (const term of GLOSSARY_TERMS) {
      for (const source of term.sources) expect(source.href, term.term).toMatch(OFFICIAL_HOST);
      for (const page of term.relatedPages) expect(page.href, term.term).toMatch(/^\/[a-z-]+$/);
    }
  });
});

describe("findGlossaryTerm", () => {
  it("slugから用語を返し、存在しなければundefinedを返す", () => {
    expect(findGlossaryTerm("kakoikomi")?.term).toBe("囲い込み");
    expect(findGlossaryTerm("unknown")).toBeUndefined();
  });
});
