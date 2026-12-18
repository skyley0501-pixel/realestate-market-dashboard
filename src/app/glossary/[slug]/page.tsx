import { findGlossaryTerm, GLOSSARY_TERMS } from "@/features/glossary/data/glossary-terms";
import type { GlossaryLink } from "@/features/glossary/domain/glossary-term";
import { GlossaryDisclaimer } from "@/features/glossary/presentation/components/GlossaryDisclaimer";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

// 用語はソースコード内の静的データのため、ビルド時に全ページを生成し、未定義のslugは404にする
export const dynamicParams = false;

export function generateStaticParams() {
  return GLOSSARY_TERMS.map((term) => ({ slug: term.slug }));
}

export async function generateMetadata({ params }: PageProps<"/glossary/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const term = findGlossaryTerm(slug);
  if (!term) return {};
  return {
    title: `${term.term}とは | 不動産用語集 | 首都圏不動産マーケットダッシュボード`,
    description: term.summary,
  };
}

function Section({ title, paragraphs }: { title: string; paragraphs: string[] }) {
  return (
    <section className="mb-8">
      <h2 className="mb-3 border-b pb-1 text-lg font-semibold">{title}</h2>
      <div className="space-y-3 text-sm leading-relaxed">
        {paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </section>
  );
}

function LinkList({ title, links, external }: { title: string; links: GlossaryLink[]; external: boolean }) {
  return (
    <section className="mb-8">
      <h2 className="mb-3 border-b pb-1 text-lg font-semibold">{title}</h2>
      <ul className="list-disc space-y-2 pl-5 text-sm">
        {links.map((link) => (
          <li key={link.href}>
            {external ? (
              <a href={link.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:no-underline">
                {link.label}
                <span className="sr-only">（新しいタブで開きます）</span>
              </a>
            ) : (
              <Link href={link.href} className="underline underline-offset-2 hover:no-underline">
                {link.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function GlossaryTermPage({ params }: PageProps<"/glossary/[slug]">) {
  const { slug } = await params;
  const term = findGlossaryTerm(slug);
  if (!term) notFound();

  return (
    <article className="mx-auto max-w-3xl px-4 py-8">
      <nav aria-label="パンくずリスト" className="mb-4 text-sm">
        <Link href="/glossary" className="text-muted-foreground underline underline-offset-2 hover:no-underline">
          不動産用語集
        </Link>
        <span aria-hidden="true" className="mx-2 text-muted-foreground">
          /
        </span>
        <span aria-current="page">{term.term}</span>
      </nav>

      <h1 className="text-2xl font-bold">{term.term}</h1>
      <p className="mb-2 text-sm text-muted-foreground">{term.reading}</p>
      {term.mangaVolumes.length > 0 && (
        <p className="mb-2 text-sm text-muted-foreground">
          『正直不動産』第{term.mangaVolumes.join("・")}巻で登場
        </p>
      )}
      <p className="mb-8 rounded-lg bg-muted px-4 py-3 text-sm leading-relaxed">{term.summary}</p>

      <Section title="意味" paragraphs={term.meaning} />
      <Section title="よくある場面" paragraphs={term.example} />
      <Section title="現在の制度" paragraphs={term.currentRules} />

      <section className="mb-8">
        <h2 className="mb-3 border-b pb-1 text-lg font-semibold">気を付けること</h2>
        <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed">
          {term.checkpoints.map((checkpoint) => (
            <li key={checkpoint}>{checkpoint}</li>
          ))}
        </ul>
      </section>

      {term.relatedPages.length > 0 && <LinkList title="REMDAで関連データを見る" links={term.relatedPages} external={false} />}
      <LinkList title="出典・根拠" links={term.sources} external />

      <GlossaryDisclaimer />
    </article>
  );
}
