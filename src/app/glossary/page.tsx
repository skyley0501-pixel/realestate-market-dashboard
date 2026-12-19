import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GLOSSARY_CATEGORIES, GLOSSARY_TERMS } from "@/features/glossary/data/glossary-terms";
import { GlossaryDisclaimer } from "@/features/glossary/presentation/components/GlossaryDisclaimer";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "不動産用語集 | 首都圏不動産マーケットダッシュボード",
  description: "囲い込み・両手仲介・サブリースなど、不動産取引でトラブルになりやすい用語を、現在の制度とあわせて解説します。",
};

export default function GlossaryPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-2 text-2xl font-bold">不動産用語集</h1>
      <p className="mb-4 text-sm text-muted-foreground">
        不動産の売買・賃貸でトラブルになりやすい用語{GLOSSARY_TERMS.length}語を、意味・よくある場面・現在の制度に分けて解説します。
      </p>
      <div className="mb-6">
        <GlossaryDisclaimer />
      </div>

      <nav aria-label="分野" className="mb-8">
        <ul className="flex flex-wrap gap-2">
          {GLOSSARY_CATEGORIES.map((category) => (
            <li key={category.id}>
              <a
                href={`#${category.id}`}
                className="inline-flex min-h-11 items-center rounded-full border px-4 text-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {category.label}
                <span className="ml-1 text-muted-foreground">（{category.terms.length}）</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {GLOSSARY_CATEGORIES.map((category) => (
        <section key={category.id} id={category.id} aria-labelledby={`${category.id}-heading`} className="mb-10 scroll-mt-20">
          <h2 id={`${category.id}-heading`} className="text-xl font-semibold">
            {category.label}
          </h2>
          <p className="mb-4 text-sm text-muted-foreground">{category.description}</p>
          <ul className="grid gap-4 sm:grid-cols-2">
            {category.terms.map((term) => (
              <li key={term.slug}>
                <Link
                  href={`/glossary/${term.slug}`}
                  className="block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Card className="h-full transition-colors hover:bg-muted/50">
                    <CardHeader>
                      <CardTitle className="text-lg">
                        {term.term}
                        <span className="ml-2 text-xs font-normal text-muted-foreground">{term.reading}</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm leading-relaxed text-muted-foreground">{term.summary}</p>
                    </CardContent>
                  </Card>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
