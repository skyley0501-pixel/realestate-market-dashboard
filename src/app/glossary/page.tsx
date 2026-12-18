import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GLOSSARY_TERMS } from "@/features/glossary/data/glossary-terms";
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
        不動産の売買・賃貸でトラブルになりやすい用語を、意味・よくある場面・現在の制度に分けて解説します。
      </p>
      <div className="mb-6">
        <GlossaryDisclaimer />
      </div>

      <ul className="grid gap-4 sm:grid-cols-2">
        {GLOSSARY_TERMS.map((term) => (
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
    </div>
  );
}
