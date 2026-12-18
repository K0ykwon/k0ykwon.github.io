CREATE TABLE chat_daily_quota (
  visitor_hash TEXT PRIMARY KEY NOT NULL,
  expires_at_ms INTEGER NOT NULL,
  attempts INTEGER NOT NULL CHECK (attempts BETWEEN 1 AND 100)
);
--> statement-breakpoint
CREATE INDEX chat_daily_quota_expiry ON chat_daily_quota (expires_at_ms);
