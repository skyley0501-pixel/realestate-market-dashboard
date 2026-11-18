-- add_reins_market_stat で作成したテーブルだけRLS有効化が漏れており、
-- SupabaseのPostgREST経由で外部から読み書きできる状態だったため有効化する。
ALTER TABLE "reins_market_stats" ENABLE ROW LEVEL SECURITY;
