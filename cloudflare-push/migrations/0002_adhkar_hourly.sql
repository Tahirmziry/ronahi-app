-- Add optional hourly adhkar preference without changing existing subscriptions.
ALTER TABLE subscriptions ADD COLUMN adhkar_enabled INTEGER NOT NULL DEFAULT 0;
