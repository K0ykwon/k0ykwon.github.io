CREATE TABLE chat_minute_quota (
  claim_id TEXT PRIMARY KEY NOT NULL,
  visitor_hash TEXT NOT NULL,
  at_ms INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX chat_minute_quota_visitor ON chat_minute_quota (visitor_hash, at_ms);
--> statement-breakpoint
CREATE INDEX chat_minute_quota_expiry ON chat_minute_quota (at_ms);
