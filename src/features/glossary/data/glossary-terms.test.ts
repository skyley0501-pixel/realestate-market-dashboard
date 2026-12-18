import { describe, expect, it } from "vitest";
import { findGlossaryTerm, GLOSSARY_TERMS } from "./glossary-terms";

describe("GLOSSARY_TERMS", () => {
  it("slugはURLに使える英小文字・数字・ハイフンのみで、重複しない", () => {
    const slugs = GLOSSARY_TERMS.map((term) => term.slug);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9-]+$/);
    expect(new Set(slugs).size).toBe(slugs.length);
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
      for (const source of term.sources) expect(source.href, term.term).toMatch(/^https:\/\/(laws\.e-gov\.go\.jp|www\.mlit\.go\.jp)\//);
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
