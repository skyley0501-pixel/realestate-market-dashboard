export interface GlossaryLink {
  label: string;
  href: string;
}

// 用語集の1項目。漫画『正直不動産』をきっかけに学んだ不動産用語を、作品の画像・セリフは使わず
// 公的資料（法令・官公庁・公的機関）を根拠に独自の文章で解説する。
export interface GlossaryTerm {
  slug: string; // URL用の英字ID
  term: string;
  reading: string; // ひらがな
  summary: string; // 一覧に出す1文の説明
  meaning: string[]; // 意味（段落ごと）
  example: string[]; // 起こりやすい場面・トラブル例（段落ごと）
  currentRules: string[]; // 現在の制度（法改正の時期を含む）
  checkpoints: string[]; // 買う人・売る人・借りる人が気を付けること
  mangaVolumes: number[]; // 『正直不動産』で登場する巻（未記入なら空）
  relatedPages: GlossaryLink[]; // REMDA内の関連データ
  sources: GlossaryLink[]; // 根拠とした公的資料
}

export interface GlossaryCategory {
  id: string; // 一覧ページ内のリンク先（アンカー）に使う英字ID
  label: string;
  description: string;
  terms: GlossaryTerm[];
}
