import type { MunicipalityOption } from "@/features/transaction/domain/repositories/municipality-repository";

// 自然文ではマスタの正式名称（例: 横浜市港北区、比企郡嵐山町）より短い呼び方が多いため、
// 正式名称に加えて「政令市名・郡名を省いた名前」「末尾の市区町村を省いた名前」でも照合する
function buildAliases(name: string): string[] {
  const shortName = name.replace(/^.+?[市郡](?=.+[区町村]$)/, "");
  const aliases = new Set([name, shortName]);
  for (const base of [name, shortName]) {
    const stem = base.replace(/[市区町村]$/, "");
    // 1文字の語幹（北・西など）は他の語の一部として誤検出しやすいため使わない
    if (stem.length >= 2) aliases.add(stem);
  }
  return [...aliases];
}

// メッセージ中で言及されている市区町村を1件返す。複数の候補に当てはまる場合は、
// より長い（具体的な）表記に一致したものを優先する（例:「横浜市西区」は「西区」より優先）。
// 省略形が複数の市区町村に該当する場合（例: 中央区）は、その名前を正式名称に持つものだけを残し、
// それも無ければ曖昧なため照合に使わない。
export function findMentionedMunicipality(
  message: string,
  municipalities: MunicipalityOption[],
): MunicipalityOption | null {
  const aliasOwners = new Map<string, MunicipalityOption[]>();
  for (const municipality of municipalities) {
    for (const alias of buildAliases(municipality.name)) {
      aliasOwners.set(alias, [...(aliasOwners.get(alias) ?? []), municipality]);
    }
  }

  let best: { municipality: MunicipalityOption; length: number; index: number } | null = null;
  for (const [alias, owners] of aliasOwners) {
    const resolved = owners.length === 1 ? owners[0] : owners.find((m) => m.name === alias);
    if (!resolved) continue;

    const index = message.indexOf(alias);
    if (index === -1) continue;

    const isBetter = !best || alias.length > best.length || (alias.length === best.length && index < best.index);
    if (isBetter) best = { municipality: resolved, length: alias.length, index };
  }

  return best?.municipality ?? null;
}
