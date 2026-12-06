ALTER TABLE instagram_connections
    ADD COLUMN IF NOT EXISTS share_followers BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS share_account_metrics BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS share_audience_demographics BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS share_content_performance BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE instagram_connections
    ALTER COLUMN followers_count DROP NOT NULL,
    ALTER COLUMN follows_count DROP NOT NULL,
    ALTER COLUMN media_count DROP NOT NULL;

UPDATE instagram_connections
SET share_followers = share_insights,
    share_account_metrics = share_insights
WHERE share_insights = TRUE
  AND share_followers = FALSE
  AND share_account_metrics = FALSE;
