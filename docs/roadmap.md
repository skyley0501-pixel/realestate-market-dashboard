# REMDA（首都圏不動産マーケットダッシュボード） 実装ロードマップ

- 作成日: 2026-07-24
- バージョン: v0.1（初版）
- 前提ドキュメント: [`requirements.md`](./requirements.md) / [`design.md`](./design.md)
- 方針: **「毎日1コミット＝1タスク」を単位に分割**し、常に動く状態を保ちながら段階的に機能を積み上げる。各タスクは半日〜1日で完了できる粒度とし、大きすぎるタスクはサブタスクに分割してある。
- コミットメッセージは [Conventional Commits](https://www.conventionalcommits.org/) 形式（`feat:`, `fix:`, `chore:`, `docs:`, `test:`, `refactor:`）を使用する。

---

## Phase 1: MVP（最低限動くもの）

**ゴール**: 国交省データを取り込み、取引情報を検索・閲覧できる状態。デプロイ済みで誰でもアクセス可能。

| Day | タスク | 実装内容 | 完了条件 | コミット例 |
|---|---|---|---|---|
| 1 | プロジェクト初期化 | `create-next-app`（App Router, TypeScript, Tailwind）でリポジトリ作成、ESLint/Prettier設定、GitHubリポジトリ作成・初回push | `npm run dev`でデフォルトページが表示される | `chore: initialize Next.js project with TypeScript and Tailwind` |
| 2 | shadcn/ui導入 | `shadcn/ui`初期化、`Button`/`Card`/`Badge`等の基本コンポーネント追加、共通レイアウト（Header/Footer）作成 | 共通レイアウトが全ページに適用され、shadcnコンポーネントが表示できる | `feat: setup shadcn/ui and base layout` |
| 3 | Supabaseプロジェクト作成・Prisma接続 | Supabaseプロジェクト作成、Prisma初期化、`DATABASE_URL`を環境変数化、`.env.example`整備 | `npx prisma db pull`でSupabaseに接続確認できる | `chore: connect Prisma to Supabase project` |
| 4 | 基礎スキーマ定義（マスタ） | `prisma/schema.prisma`に`Prefecture`, `Municipality`, `Station`を定義しマイグレーション実行 | `npx prisma migrate dev`が成功し、テーブルがSupabase上に作成される | `feat: add prefecture/municipality/station schema` |
| 5 | 取引スキーマ定義 | `Transaction`テーブルを追加（価格・面積・築年数・間取り等）、インデックス設定 | マイグレーション成功、Prisma Studioでテーブル確認可能 | `feat: add transaction schema` |
| 6 | 国交省APIクライアント作成（シード用スクリプト） | `scripts/fetch-reinfolib.ts`で不動産情報ライブラリAPIから東京都1区分・直近数四半期のデータを取得しJSON保存 | スクリプト実行でJSONファイルが生成される | `feat: add script to fetch reinfolib transaction data` |
| 7 | シードデータ投入 | 取得JSONをクレンジング（表記ゆれ正規化・欠損除外）しPrisma seedスクリプトでDBへ投入 | `npx prisma db seed`でTransactionテーブルに実データが入る | `feat: add seed script for transaction data` |
| 8 | 共有ドメイン基盤 | `shared/domain`に`Money`, `DomainError`、`shared/application`に`Result`型を実装 | Vitestで`Money`の加算・丸め処理の単体テストが通る | `feat: add shared domain primitives (Money, Result, DomainError)` |
| 9 | transaction feature: domain層 | `Transaction` Entity、`FloorPlan`/`BuildingAge` Value Object、`TransactionRepository` interfaceを実装 | 型チェック通過、Entity生成のユニットテストが通る | `feat(transaction): add domain entities and repository interface` |
| 10 | transaction feature: application層 | `SearchTransactionsUseCase`, `GetTransactionDetailUseCase`を実装（Repositoryはモックでテスト） | UseCaseの単体テスト（正常系・0件時）が通る | `feat(transaction): add search and detail use cases` |
| 11 | transaction feature: infrastructure層 | `PrismaTransactionRepository`実装、`container.ts`でDI構成 | Repository経由でDBから実データが取得できることを結合テストで確認 | `feat(transaction): implement Prisma repository` |
| 12 | `/api/transactions` 実装 | Route Handler、Zodによるクエリバリデーション、共通エラーハンドラの初期実装 | `curl`で検索条件付きJSONレスポンスが返る | `feat(api): add GET /api/transactions endpoint` |
| 13 | `/api/transactions/[id]` 実装 | 詳細取得エンドポイント、404時のエラーレスポンス確認 | 存在するID→200、存在しないID→404が返る | `feat(api): add GET /api/transactions/:id endpoint` |
| 14 | 取引一覧ページ | `/transactions` Server Componentで初期一覧をSSR表示、`TransactionTable`実装 | ブラウザで一覧が表示され、ページネーションが動作する | `feat(transaction): add transaction list page` |
| 15 | 検索フィルタUI | `TransactionFilterPanel`（React Hook Form + Zod）、URL query paramsとの同期 | フィルタ変更でURLが更新され、結果が絞り込まれる | `feat(transaction): add filter form synced with URL params` |
| 16 | 取引詳細ページ | `/transactions/[id]`実装、`TransactionDetailCard`作成 | 一覧から詳細への遷移、詳細情報が表示される | `feat(transaction): add transaction detail page` |
| 17 | トップページ・About初版 | `/`（LP）、`/about`の静的コンテンツ作成（技術スタック紹介の骨子） | 主要導線からtransactions一覧へ遷移できる | `feat: add landing page and about page skeleton` |
| 18 | Vercel初回デプロイ | Vercelプロジェクト連携、環境変数設定、プレビューデプロイ確認 | 公開URLで一覧〜詳細まで一通り動作する | `chore: setup Vercel deployment` |

**Phase 1完了条件**: 実データに基づき取引検索〜詳細閲覧ができるアプリが本番URLで動作している。

---

## Phase 2: 分析機能

**ゴール**: エリア単位の統計・トレンド・比較・地図可視化により「市場を分析できる」ことを示す。

| Day | タスク | 実装内容 | 完了条件 | コミット例 |
|---|---|---|---|---|
| 19 | market feature: domain層（値オブジェクト） | `UnitPrice`, `PriceStatistics`（IQR外れ値除去込み）を実装 | 外れ値を含むテストデータで中央値・坪単価が正しく算出されるユニットテストが通る | `feat(market): add UnitPrice and PriceStatistics value objects` |
| 20 | market feature: 集約・ドメインサービス | `AreaMarketSnapshot`集約、`MarketStatisticsCalculator`（トレンド率計算含む）を実装 | 前年同期比の計算がテストで正しく検証される | `feat(market): add AreaMarketSnapshot and statistics calculator` |
| 21 | `AreaStatistics`テーブル追加 | スキーマ追加・マイグレーション、集計バッチスクリプト作成（市区町村×期間で事前集計） | バッチ実行でテーブルに集計結果が入る | `feat(market): add area_statistics table and aggregation script` |
| 22 | market feature: application/infrastructure層 | `ListAreasUseCase`, `GetAreaDetailUseCase`, `PrismaAreaRepository`実装 | 結合テストでエリア一覧・詳細が取得できる | `feat(market): add area use cases and repository` |
| 23 | `/api/areas`, `/api/areas/[code]` 実装 | Route Handler、キャッシュヘッダ設定 | JSONレスポンスにmedian/average/trendRateが含まれる | `feat(api): add area list and detail endpoints` |
| 24 | エリアランキングページ | `/areas`実装、`AreaRankingTable`（坪単価・上昇率・件数でソート） | 並べ替えが正しく動作する | `feat(market): add area ranking page` |
| 25 | Chart.js導入・価格推移グラフ | `react-chartjs-2`導入、`PriceTrendChart`（shared/ui）実装 | エリア詳細で四半期推移の折れ線グラフが表示される | `feat(ui): add PriceTrendChart with Chart.js` |
| 26 | エリア詳細ページ | `/areas/[code]`実装（統計サマリー＋価格推移＋間取り別分布） | 実データに基づくグラフ・数値が表示される | `feat(market): add area detail page` |
| 27 | トレンド分析ページ | `GetTrendsUseCase`, `/api/trends`, `/trends`ページ（複数エリア比較の折れ線） | 2エリア以上を選択して同一グラフで比較できる | `feat(market): add trend comparison page` |
| 28 | エリア比較機能 | `CompareAreasUseCase`, `/api/areas/compare`, `AreaComparisonView`（レーダーチャート） | クエリパラメータで指定した最大4エリアが比較表示される | `feat(market): add area comparison feature` |
| 29 | MapLibre GL導入・基本地図 | `MarketMap`（shared/ui）実装、エリア境界のポリゴン表示 | 地図上に1都3県の市区町村境界が描画される | `feat(ui): integrate MapLibre GL with municipality boundaries` |
| 30 | メッシュヒートマップ実装 | `/api/map/heatmap`、坪単価レンジによる色分けレイヤー | ズームレベルに応じて集計粒度が変化し色分け表示される | `feat(market): add price heatmap layer` |
| 31 | ダッシュボード統合 | `/dashboard`実装（地図＋主要統計＋トレンドサマリーを1画面に集約） | 主要指標と地図が1画面で確認できる | `feat: add market dashboard page` |
| 32 | 統計精度の検証・リファクタ | 外れ値除去ロジックのエッジケーステスト追加、パフォーマンス確認（大量データでのクエリ速度） | 主要ユースケースのテストカバレッジが分析系ロジックで一定水準に達する | `test(market): add edge case tests for statistics calculation` |

**Phase 2完了条件**: エリア分析（統計・トレンド・比較・地図）が実データで機能し、Phase 1の検索機能と連携している。

---

## Phase 3: AI機能

**ゴール**: LLMとMLを活用した機能により「AI活用」「データ分析力」を明確にアピールする。

| Day | タスク | 実装内容 | 完了条件 | コミット例 |
|---|---|---|---|---|
| 33 | LlmClient抽象化 | `LlmClient` interface定義、`GeminiLlmClient`実装（無料枠のFlashモデルを使用）、環境変数`AI_PROVIDER`によるcontainer切替（デフォルト`gemini`） | Gemini経由で単純なプロンプト応答がテストで確認できる | `feat(conversation): add LlmClient abstraction with Gemini adapter` |
| 34 | 将来プロバイダ差し替え用アダプタ整備 | `OpenAiLlmClient`/`ClaudeLlmClient`のスタブ実装（`AI_PROVIDER`切替の型のみ用意、実呼び出しは未実装として明示的にエラー）、README/ADRに切り替え方針を記録 | `AI_PROVIDER`に`openai`/`claude`を指定した際、意図が伝わるエラーメッセージで失敗する | `feat(conversation): add provider-switch stubs for OpenAI/Claude` |
| 35 | AIエリア講評: ドメイン・UseCase | `AiAreaReportRepository` interface、`GetAreaReportUseCase`実装（キャッシュ確認→なければ生成） | モックLlmClientでUseCaseの単体テストが通る | `feat(market): add area report generation use case` |
| 36 | AIエリア講評: DB・API・UI統合 | `ai_area_reports`テーブル追加、`/api/areas/[code]/report`実装、`AreaReportPanel`をエリア詳細に統合 | エリア詳細ページでAI生成レポートが表示され、再訪時はキャッシュから即座に表示される | `feat(market): integrate AI area report into area detail page` |
| 37 | 自然言語検索: パーサー実装 | `NaturalLanguageQueryParser` interface・実装（function callingで検索条件JSON化）、Zodスキーマで出力検証 | 「渋谷区で築10年以内5000万円台」→正しい検索条件JSONに変換されるテストが通る | `feat(conversation): add natural language query parser` |
| 38 | 自然言語検索: API・UI統合 | `/api/search/nl`実装、取引検索ページに自然文検索ボックスを追加 | 自然文入力から`/transactions`の絞り込み結果に遷移できる | `feat(transaction): add natural language search entry point` |
| 39 | 価格予測: ドメイン | `PredictionInput`/`PredictionResult` Value Object、`PricePredictionModel` interface、`HeuristicPricePredictionModel`（エリア平均坪単価＋築年数/駅距離補正）実装 | サンプル入力に対する予測値がテストで妥当な範囲に収まる | `feat(prediction): add heuristic price prediction model` |
| 40 | 価格予測: API・UI | `PredictPriceUseCase`, `/api/ai/predict`, `PredictForm`/`PredictResultCard`/`FeatureImportanceBar`実装 | フォーム入力→予測価格と寄与度が表示される | `feat(prediction): add price prediction page` |
| 41 | AIチャット: ドメイン・DB | `ChatSession`/`ChatMessage` Entity、`chat_sessions`/`chat_messages`テーブル、`PrismaChatRepository`実装 | チャットメッセージがDBに保存・取得できる | `feat(conversation): add chat session persistence` |
| 42 | AIチャット: ストリーミングAPI | `SendChatMessageUseCase`、`/api/ai/chat`（SSE）実装、統計データをコンテキスト注入するRAG的処理 | curlでSSEストリームが逐次返ってくることを確認 | `feat(conversation): add streaming chat endpoint` |
| 43 | AIチャット: UI | `/ai/chat`、`ChatWindow`/`ChatMessageBubble`/`ChatSuggestionChips`実装 | チャット画面で質問→ストリーミング回答が表示される | `feat(conversation): add AI chat page` |
| 44 | レート制限・フォールバック整備 | IPベースのレート制限（Upstash Redis等）、AI障害時のフォールバックUI確認 | 連続リクエストで制限が発動し、LLM障害時も他機能が縮退動作する | `feat(conversation): add rate limiting and AI fallback handling` |

**Phase 3完了条件**: 自然言語検索・AIレポート・AIチャット・価格予測の4機能がすべて実データと連携して動作している。

---

## Phase 4: UI改善

**ゴール**: ポートフォリオとしての第一印象を高めるビジュアル・体験の磨き込み。

| Day | タスク | 実装内容 | 完了条件 | コミット例 |
|---|---|---|---|---|
| 45 | デザインシステム整理 | カラーパレット・タイポグラフィのTailwind設定統一、`frontend-design`的な一貫性の見直し | 全ページで配色・余白のトンマナが統一される | `refactor(ui): unify design tokens across pages` |
| 46 | レスポンシブ対応の見直し | モバイルナビゲーション、地図・グラフのモバイルレイアウト調整 | 主要画面がスマートフォン幅で崩れずに操作できる | `fix(ui): improve responsive layout for mobile` |
| 47 | ダークモード対応 | `next-themes`導入、shadcn/ui・Chart.js・MapLibreスタイルのダーク対応 | テーマ切替で全コンポーネントが正しく配色変更される | `feat(ui): add dark mode support` |
| 48 | ローディング/Suspense整備 | 各ページに`loading.tsx`、スケルトンコンポーネント追加 | データ取得中にレイアウトシフトなくスケルトンが表示される | `feat(ui): add loading skeletons for async pages` |
| 49 | エラー画面のデザイン | `error.tsx`, `not-found.tsx`のデザイン、トースト通知の統一 | 意図的にエラーを発生させた際に分かりやすいUIが表示される | `feat(ui): design error and not-found pages` |
| 50 | グラフ・地図のビジュアル改善 | 配色・凡例・ツールチップの調整（dataviz観点でのアクセシブルな配色） | ヒートマップ・グラフの配色がライト/ダーク双方で判読しやすい | `refactor(ui): improve chart and map visual accessibility` |
| 51 | アクセシビリティ改善 | コントラスト比・キーボード操作・aria属性の見直し | Lighthouseのアクセシビリティスコアが基準値以上になる | `fix(a11y): improve keyboard navigation and contrast` |
| 52 | トップ・Aboutページ強化 | ポートフォリオとしてのストーリーテリング（アーキテクチャ図・技術選定理由の掲載）を作り込み | `/about`にアーキテクチャ図とスタック紹介が完成する | `feat: polish landing and about page content` |

**Phase 4完了条件**: 全画面が一貫したデザインで、モバイル・ダークモード・アクセシビリティに配慮された状態になっている。

---

## Phase 5: リリース

**ゴール**: 認証・個人化機能を追加し、本番公開に足る品質に仕上げる。

| Day | タスク | 実装内容 | 完了条件 | コミット例 |
|---|---|---|---|---|
| 53 | Supabase Auth導入 | Google OAuth設定、`@supabase/ssr`でのクライアント構成、`/login`ページ実装 | Googleログイン・ログアウトが動作する | `feat(identity): add Supabase Google OAuth login` |
| 54 | 認証Middleware・ガード | `middleware.ts`でセッション検証、`/favorites`への未認証アクセス制御 | 未ログイン時に`/favorites`から`/login`へリダイレクトされる | `feat(identity): add auth middleware for protected routes` |
| 55 | お気に入り機能 | `FavoriteArea` Entity、`favorite_areas`テーブル、`AddFavoriteUseCase`等、`/api/favorites`実装 | エリア詳細からお気に入り登録・解除ができる | `feat(identity): add favorite areas feature` |
| 56 | 保存検索条件機能 | `SavedSearch` Entity、`/api/saved-searches`、取引検索画面への保存導線追加 | 検索条件を保存し、一覧から再実行できる | `feat(identity): add saved search conditions feature` |
| 57 | RLSポリシー設定 | Supabase側でお気に入り・保存検索テーブルにRLS適用 | 他ユーザーのデータにAPI経由でもアクセスできないことを確認 | `chore(security): add RLS policies for user-owned tables` |
| 58 | お気に入り一覧ページ | `/favorites`実装（お気に入りエリア＋保存検索の一覧表示） | ログインユーザーが自分の保存データを閲覧・削除できる | `feat(identity): add favorites page` |
| 59 | SEO/OGP整備 | メタデータ・OGP画像・`sitemap.xml`・`robots.txt`設定 | 各ページのシェア時にOGPが正しく表示される | `feat: add SEO metadata and OGP images` |
| 60 | パフォーマンス最適化 | 画像最適化、バンドルサイズ確認、不要な再レンダリング解消 | Lighthouseパフォーマンススコアが基準値以上になる | `perf: optimize bundle size and image loading` |
| 61 | 本番環境変数・最終デプロイ設定 | Vercel本番環境の環境変数整理、ドメイン設定（任意） | 本番URLで全機能が想定通り動作する | `chore: finalize production environment configuration` |
| 62 | README・ドキュメント整備 | セットアップ手順、アーキテクチャ図、デモURL、スクリーンショットをREADMEに整理 | READMEだけで初見の採用担当者がプロジェクトの全体像を理解できる | `docs: complete README with architecture and setup guide` |

**Phase 5完了条件**: 認証・個人化機能を含めた全機能が本番環境で安定動作し、ポートフォリオとして公開できる状態になっている。

---

## Phase 6: 運用

**ゴール**: 継続的な品質担保・監視体制を整え、「保守性」「運用力」も示せる状態にする。

| Day | タスク | 実装内容 | 完了条件 | コミット例 |
|---|---|---|---|---|
| 63 | GitHub Actions CI構築 | `lint → typecheck → test → build`のワークフロー作成、PRごとに自動実行 | PR作成時にCIが自動実行され結果がステータスチェックに反映される | `ci: add GitHub Actions pipeline for lint/typecheck/test/build` |
| 64 | 単体テスト拡充 | Domain/Application層（market, transaction, prediction）のテストカバレッジ拡充 | 主要UseCaseのカバレッジが目標値に到達する | `test: expand unit test coverage for core use cases` |
| 65 | E2Eテスト導入 | Playwrightで主要導線（検索→詳細、AIチャット、お気に入り登録）のE2Eテスト作成 | CI上でE2Eテストが安定して通過する | `test: add Playwright e2e tests for critical user flows` |
| 66 | エラー監視導入 | Sentry等の導入、`requestId`とクライアントエラーの相関確認 | 意図的なエラーがSentryに記録され、requestIdで追跡できる | `chore: integrate error monitoring with Sentry` |
| 67 | データ定期同期バッチ | 国交省APIの定期同期を GitHub Actions cron / Vercel Cron で自動化、`sync_logs`記録 | スケジュール実行で最新データが自動反映される | `feat: automate periodic reinfolib data sync` |
| 68 | ログ・監視ダッシュボード整備 | AI呼び出しコスト・レイテンシ、APIエラー率の可視化（簡易ダッシュボードまたは外部サービス連携） | 主要メトリクスが1画面で確認できる | `feat(ops): add monitoring dashboard for AI usage and errors` |
| 69 | ADR整備・技術負債の棚卸し | `docs/adr/`に主要な設計判断を記録、既知の技術負債をIssue化 | 主要な意思決定がADRとして残り、負債がIssueで管理されている | `docs: add ADRs for key architecture decisions` |
| 70 | 継続改善サイクルの確立 | 障害対応フロー・振り返り（KPT等）のドキュメント化、次期拡張機能（住宅ローンシミュレーション等）のIssue起票 | 運用フローが文書化され、拡張ロードマップがIssueとして管理されている | `docs: document operational runbook and next roadmap items` |

**Phase 6完了条件**: CI/CD・監視・自動同期・ドキュメントが揃い、継続的に安全に機能追加できる運用体制が確立している。

---

## Phase 7: その他実装

**ゴール**: Phase1〜6の計画外だが、市況の変化やユーザーからの要望に応じて追加した機能を記録する（継続的に追記されるフェーズのため、Phase 4完了・公開後も随時追加される）。

| Day | タスク | 実装内容 | 完了条件 | コミット例 |
|---|---|---|---|---|
| 71 | 金利動向ページの追加 | 長期金利上昇局面を踏まえ、財務省「国債金利情報」CSVから国債10年利回りを取得するバッチ、日銀政策金利の手動シード、両者を重ねたグラフを表示する`/rates`ページを追加 | 金利推移グラフが表示され、本番でも実データが確認できる | `feat(interest-rate): add JGB 10-year yield and BOJ policy rate tracking` |
| 72 | ナビゲーション再編 | 「金利動向」が「エリア分析」に混在していると分かりにくいとのフィードバックを受け、「関連情報」ドロップダウンを新設して分離 | 「関連情報」タブから金利動向へ遷移できる | `refactor(nav): split rates into a new "関連情報" dropdown` |
| 73 | 金融政策ニュース見出しの追加 | 日銀・FRB公式RSSから金融政策決定会合・FOMC関連の見出しを取得し、`/rates`ページに一覧表示。本文は転載せず見出し・リンク・日付のみ保持 | 日銀・FRBのニュース見出しが表示され、本番でも実データが確認できる | `feat(interest-rate): add monetary policy news headlines from BOJ and FRB` |
| 74 | 金利チャートのモバイル対応 | モバイル幅でチャートが潰れて見えるフィードバックを受け、コンテナに明示的な高さを設定し`maintainAspectRatio: false`に変更、X軸ラベル数を調整 | モバイル幅でもグラフが十分な高さで表示される | `fix(ui): prevent interest rate chart from collapsing on mobile` |
| 75 | 水害・土砂災害ハザード機能の追加 | 台風・線状降水帯による水害リスクの高まりを踏まえ、国交省「不動産情報ライブラリ」防災情報API（洪水浸水想定区域・土砂災害警戒区域・国土調査災害履歴）から市区町村単位の該当有無と過去の水害・土砂災害履歴を取得し、エリア詳細ページに表示 | エリア詳細ページに防災情報セクションが表示され、本番でも実データが確認できる | `feat(hazard): add flood and landslide risk info to area detail page` |
| 76 | 災害履歴の地図表示 | 「区内のどこで発生したか分かるようにしたい」との要望を受け、災害履歴に被害範囲のGeoJSON Geometryを保存し、エリア詳細ページの小地図に土砂系/水系で色分けして重ね表示。あわせて防災情報API取得バッチに一時的なネットワークエラー用のリトライ（最大3回、指数バックオフ）を追加 | 地図上に被害範囲が表示され、本番でも実データが確認できる | `feat(hazard): show disaster history extent on a map` |
| 77 | 災害履歴レイヤーの表示不具合修正 | 本番で地図は表示されるが点・面のレイヤーが描画されないとのフィードバックを受け対応。(1) MapLibreの`["geometry-type"]`式に依存していたfilterを`properties.geometryType`＋`["get", ...]`の確実な方式に変更 (2) 実データを調査すると被害範囲ポリゴンが数十m四方など極小で初期ズームでは視認できないと判明し、ズームに関わらず見える中心点マーカー（centroidレイヤー）を追加 (3) ポップアップ文字がページのダークテーマ色を引き継ぎ白飛びしていたため濃色を明示指定。ロジックの単体テストを追加 | 地図上に色分けされたマーカーが表示され、クリックで内容が読める | `fix(hazard): render point/polygon disaster history layers reliably` / `fix(hazard): add always-visible centroid markers for tiny disaster polygons` / `fix(hazard): fix hard-to-read popup text color on disaster history map` |
| 78 | 災害履歴の区域外データ除外 | 「千代田区のページに他区のマーカーが付いている」との指摘を受け調査。取得方式（代表点周辺3x3タイル、約30km四方）が面積の小さい市区町村では隣接エリアのデータまで拾っていたと判明し、市区町村の区域ポリゴン（kanto-municipalities.geojson）を使い実際にその区域内にある履歴だけへ絞り込む処理を追加（洗い替え）。レイキャスティング法による点-多角形判定を`src/shared/domain/geo/geometry-utils.ts`に共通ユーティリティとして新設 | 各エリアの地図・一覧に自エリア内の履歴のみ表示される | `fix(hazard): filter disaster history to actual municipality boundaries` |
| 79 | 国土地理院個別災害データの追加 | 「令和以降の最新データが無い」との指摘を受け調査。既存データ（国土調査「土地履歴調査」）は調査時点（2010年代半ば頃）までの過去文献アーカイブと判明し、国土地理院が大規模災害ごとに個別公開する浸水推定図（ZIP同梱GeoJSON）を取り込む仕組みを新設。第1弾として令和元年東日本台風（2019-10-12）を追加し、川越市等に反映 | 令和以降の災害が地図・一覧に表示され、本番でも実データが確認できる | `feat(hazard): add recent disaster data from GSI individual event releases` |
| 80 | ダッシュボードページの整理 | 117市区町村分のチェックボックスが常に全展開でごちゃついていたエリア選択を都道府県別アコーディオンに変更。その上で、ダッシュボードページの中身がホーム・トレンド分析・マーケットマップとほぼ重複していたため削除し、`/dashboard`はホームへ301リダイレクト。ナビゲーション・各所の導線をホームへ整理 | `/dashboard`アクセスがホームへリダイレクトされ、主要機能への導線は維持される | `feat(dashboard): collapse area selector by prefecture into an accordion` / `refactor: remove dashboard page, redirect to home instead` |
| 81 | マンション市場動向機能の追加、取引データ5年分投入時の不具合対応 | 1都3県の新築分譲マンション供給戸数（e-Stat「建築着工統計調査」）と中古マンション取引価格（自社実取引データを都道府県×四半期で集計）の推移を「関連情報」タブに追加。あわせて取引データを直近5年分（663,860件）に拡張する際、一括投入（`createMany`）がタイムアウトして固まる問題が発生し、5,000件ずつのバッチ投入に変更して解決。さらにマンション市場動向ページがビルド時点のデータで静的固定され、DB更新後も本番に反映されない問題を発見し`force-dynamic`化で修正 | マンション市場動向ページが実データで表示され、取引データが直近5年分本番に反映されている | `feat(condo-market): add new/secondhand condominium supply and price trends` / `fix: マンション市場動向ページのデータ更新が反映されない問題を修正` |
| 82 | ホーム画面の統計表示の改善 | 「最新データが速報値である旨」と「各指標の算出基準」をホーム下部に明記。都心部（例: 港区）と郊外・山間部を同じ平均に混ぜないよう、坪単価・前期比・中央値を都道府県別に算出する方式に変更。取引件数が極端に少ない市区町村（統計的代表性が低いエリア）について、しきい値ごとの影響（除外市区町村数・取引件数への影響度）を確認できるインタラクティブな可視化ツールを作成してユーザーと検討し、5年累計1000件以下の95市区町村を集計・ランキング表示の対象から除外（生のTransactionデータは保持し取引検索では引き続き利用可能） | ホーム・エリアランキング等の表示が都道府県別かつ統計的に代表性のあるエリアのみになり、算出基準が明記されている | `feat: ホーム統計を都道府県別に分け、取引の少ない市区町村を集計対象から除外` |
| 83 | Aboutページに著作権表記を追加 | GitHub上のソースコードを無断でコピーされ類似サイトを作られるリスクに備え、著作権法の根拠条文（第10条・第21条・第27条等）と関連判例（スペース・インベーダー・パートII事件、江差追分事件）を調査した上で、著作権の帰属・GitHub公開が利用許諾を意味しない旨をAboutページ下部に明記 | Aboutページに著作権表記が表示され、本番でも確認できる | `feat: Aboutページに著作権表記を追加` |
| 84 | 「トレンド分析」と「エリア比較」機能の統合・再設計 | ページ名が分かりづらいとの指摘を受け「トレンド分析」を「エリア比較」に改称。需要の低かった旧「エリア比較」（坪単価・中央値・取引件数・前期比の4項目レーダーチャート）を関連コードごと削除し、代わりに本ページで取引件数・平均坪単価・中央値の推移を折れ線グラフ3枚で比較できるよう拡張。あわせてホーム画面の統計セクション（都道府県別動向・算出基準の説明）をこのページへ移動し、モバイルでのホーム画面の情報過多を解消 | 「エリア比較」ページで3指標の推移比較ができ、ホーム画面がスマートフォン幅でもすっきり表示される | `feat: 「トレンド分析」を「エリア比較」にリネームし、旧エリア比較(4項目)を統合` / `refactor: ホーム画面の統計セクションをエリア比較ページへ移動` |
| 85 | マーケットマップへのハザードマップ追加 | エリア詳細ページ経由でしか見られず気づきにくかった災害情報について、1都3県全域を俯瞰できる「ハザードマップ」をマーケットマップページの下部に新設（既存のDisasterHistoryMapの座標変換・配色ロジックを再利用）。あわせて表示期間を精査し、1980年より前の古い履歴240件を削除して直近の履歴（147件）に整理、見出しと地図の間に対象範囲（年数・件数）を明記する表示を追加 | マーケットマップでハザードマップが表示され、対象範囲が明記されている | `feat: マーケットマップにハザードマップ（1都3県全域の水害・土砂災害履歴）を追加` / `feat: ハザードマップの見出しと地図の間に対象範囲を明記` |
| 86 | モバイル表示の改善と文章の整理 | (1) エリア比較ページの折れ線グラフがモバイル幅で潰れて見えない問題を、コンテナの明示的な高さ（`h-64 sm:h-80`）と`maintainAspectRatio: false`で修正 (2) 「都道府県別の市場動向」の枠内でモバイル時に1文字だけ改行される問題を文字サイズ・折り返し設定で修正 (3) 「都道府県別の市場動向」下の文章と「統計データについて」下の文章がほぼ同内容だったため後者に集約 | モバイル幅でグラフ・表が崩れず表示され、重複した説明文が1か所に整理されている | `fix(ui): エリア比較ページの折れ線グラフがモバイルで潰れる問題を修正` / `fix(ui): 都道府県別の市場動向テーブルがモバイルで1文字だけ改行される問題を修正` / `fix: 「都道府県別の市場動向」と「統計データについて」の重複文章を集約` |
| 87 | 首都圏中古住宅市場レポートの追加 | 東日本レインズ「月例速報マーケットウオッチ」をもとに、首都圏中古マンション・中古戸建の成約件数・成約㎡単価・在庫件数、成約㎡単価と新規登録㎡単価の乖離、都県別の直近動向を表示する`/reins-report`を新設（`ReinsMarketStat`テーブル追加、数値は月次で`scripts/seed-reins-market-stats.ts`へ転記）。著作権ルール（出典明記・転載せず数値のみ利用）に従い、PDF原本は`.gitignore`で公開リポジトリ対象外とした。掲載した「現場からの所感・今後の見通し」セクションはREMDAの方針に合わないため削除（面接用メモへ移管） | 本番でレポートが実データで表示され、出典が明記されている | `feat: 首都圏中古住宅市場レポートページを追加（東日本レインズ統計）` / `fix: 首都圏中古住宅市場レポートから「現場からの所感・今後の見通し」を削除` |
| 88 | 2026年10月分の統計データ更新と台風25号の浸水域追加 | 久々の起動に伴い、Supabase無料プランの自動停止を復旧した上で更新可能なデータを選別して一括更新。(1) REINS 2026年9月度を追加し、成約件数・在庫件数の前年同月比（-22.7% / +15.1%）の注記をページに追加 (2) 政策金利に2026-09-18の1.25%を追加、国債利回り・金融政策ニュースを再取得 (3) 取引データ2026Q2（28,638件）を投入。`prisma/seed.ts`に`--period`オプションを追加し、指定四半期の既存分を削除してから投入する冪等な差分投入に対応（従来は`createMany`のみで、全ファイル再投入すると二重登録になる）、続けてエリア統計・マンション市場の集計を再計算 (4) 令和8年台風第25号（北印旛沼周辺）の浸水推定図を災害履歴に追加。国土地理院の図がMultiPolygonで提供されていたのに取り込みスクリプトがPolygonとして束ねていたため座標の入れ子が1段深くなり地図に描画されなかった不具合を修正し、本番で表示を確認 | 本番で9月度のREINSデータ・1.25%の政策金利・2026Q2取引・台風25号の浸水域がそれぞれ確認できる | `2026年10月分のデータ更新（REINS9月度・政策金利・台風25号浸水域・取引2026Q2）` / `fix: 浸水推定図の取り込みでMultiPolygonの入れ子が1段深くなり描画されない問題を修正` |
| 89 | Supabase再作成からの全面復旧と潜在不具合の修正 | 長期放置でSupabaseプロジェクトが再作成され（project ref変更）、DBを使う全APIが500に。トップ・金利ページはビルド時キャッシュで表示されていたため、DB接続に原因を絞り込んだ。PC移行でNode.js・Gitが無かったためwingetで再導入し、`.env`を新プロジェクトへ差し替え（USBバックアップ側の`.env`を編集していた・自動生成パスワードの記号でP1000、の2点でつまずき）、`migrate deploy`後に取引20期分（692,498件）と各種統計を原本から再投入。復旧確認で (1) 建築年に完成予定年が入る青田売りの取引で取引検索全体が500になる`BuildingAge`の不具合 (2) `GET /api/transactions`がlimit未指定で全件を返す問題 (3) `reins_market_stats`のRLS有効化漏れ を発見し修正。Vercelの`DATABASE_URL`更新・再デプロイで本番復旧 | 本番の全ページ・APIが200で表示され、建築年2028年の取引が築0年で表示される | `fix: Supabase再作成後の復旧で見つかった取引検索エラーとRLS漏れを修正` |
| 90 | 2026年12月分のデータ更新（政策金利1.5%・REINS11月度）と公表文書リンク | (1) 2026年12月の金融政策決定会合での利上げを受け、政策金利に2026-12-18の1.5%を追加 (2) `policy_rates`に`source_url`列を追加し、過去分を含む全7回の改定を日銀の公表文書「金融市場調節方針の変更について」（PDF）に紐付け、`/rates`の政策金利カードからリンク (3) 利上げ時の公表文書は題名に「金融政策決定会合」を含まずニュース一覧から漏れていたため、日銀RSSの絞り込み条件に「金融市場調節方針」を追加 (4) REINS 2026年11月度を追加 (5) 国債10年利回りを2026-11-30分まで再取得。本番DBの構造変更は先にマイグレーションを適用してからコードをデプロイする順序とした（逆だと金利ページが存在しない列を参照してエラーになるため） | 本番で1.50%の政策金利と公表文書リンク、本日の日銀発表のニュース見出し、11月度のREINSデータが確認できる | `2026年12月分のデータ更新（政策金利1.5%・REINS11月度）と公表文書リンク` |
| 91 | AIチャットの無応答・遅延・上限超過への対応 | Gemini無料枠の応答が数十秒〜数分かかり、Vercelの実行時間上限で完了合図もエラーも無いまま切断され、画面に何も出ていなかった。(1) 回答ストリームに120秒の締め切り（`withDeadline`）を設け、完了合図が無いまま切断された場合も画面でエラー表示 (2) エリア名の抽出をLLMから市区町村マスタとの文字列照合（`findMentionedMunicipality`、政令市・郡名や末尾の市区町村を省いた呼び方にも対応）に置き換え、LLM呼び出しを1回に削減（ローカルで約1分半〜2分→約20秒）(3) 無料枠の上限が実測で1日20回に下がっていたため、HTTP 429を`LlmQuotaExceededError`に変換し「本日のAI利用回数の上限に達しました」と案内 | 本番で時間切れ・上限超過時にそれぞれ専用の案内が表示される | `fix: AIチャットでGeminiの応答が遅いと無言のまま終わる問題を修正` / `perf: AIチャットのエリア名抽出をLLMから市区町村マスタの文字列照合に置き換え` / `fix: Gemini無料枠の上限超過時にAIチャットで専用の案内を表示` |
| 92 | 不動産用語集（試作10語）の追加 | 漫画『正直不動産』で取り上げられるテーマを題材に、囲い込み・両手仲介・サブリースなど10語を「意味・よくある場面・現在の制度・気を付けること」に分けて解説する`/glossary`を新設。作品の画像・セリフは使わず、根拠はe-Gov法令検索・国土交通省の資料に限定し、作品・出版社と無関係である旨を明記。用語は編集コンテンツのためDBではなくソースコード内の静的データとし、`generateStaticParams`でビルド時に全ページを生成（DBが停止していても表示できる）。関連する用語からREINSレポート・取引検索・マーケットマップへ誘導 | 一覧と10語の詳細ページが表示され、出典リンクが公的資料を指している | `feat: 不動産用語集ページを追加（試作10語）` |
| 93 | 不動産用語集を80語に拡充 | 賃貸・土地建物の決まり・マンション・住宅ローン・相続や税金などの70語を追加し、一覧を7分野に分けて分野へのリンクを設置。1ファイルが長くなりすぎるため、用語データは分野ごとに`data/terms/*.ts`へ分割し、分野はファイル単位で決まるため用語側には持たせない（二重管理を避ける）。根拠はe-Gov法令検索・官公庁・公的機関の資料で、条文番号の実在とリンク先をスクリプトで照合。既存10語のうち2語の不正確な表現（仲介手数料の計算式・契約不適合の通知期間の対象）も修正 | 80語の詳細ページが表示され、分野リンクで該当箇所へ移動し、出典リンクが開ける | `feat: 不動産用語集を7分野80語に拡充` |

**Phase 7完了条件**: なし（計画外の追加機能を随時記録し続けるフェーズのため、固定の完了条件は設けない）。

---

## 全体サマリー

| Phase | 想定日数 | ゴール |
|---|---|---|
| Phase 1: MVP | 18日 | 実データでの取引検索・閲覧が本番URLで動作 |
| Phase 2: 分析機能 | 14日 | エリア統計・トレンド・比較・地図可視化が機能 |
| Phase 3: AI機能 | 12日 | 自然言語検索・AIレポート・AIチャット・価格予測が動作 |
| Phase 4: UI改善 | 8日 | デザイン一貫性・レスポンシブ・ダークモード・アクセシビリティ対応 |
| Phase 5: リリース | 10日 | 認証・お気に入り・SEO・本番公開品質の達成 |
| Phase 6: 運用 | 8日 | CI/CD・監視・自動同期・ドキュメント体制の確立 |
| Phase 7: その他実装 | 随時 | 計画外の追加機能（金利動向など）を継続的に記録 |
| **合計** | **約70日（1日1コミットペース）+ 随時追加分** | |

各タスクは独立してpush可能な単位に分割してあるが、実際の進捗に応じて前後してよい（例: Phase 4のデザイン改善をPhase 2の途中に差し込む等）。重要なのは「常にmainブランチがビルド・デプロイ可能な状態を保つ」ことであり、大きな機能追加も可能な限りこの単位まで分解してから着手する。
