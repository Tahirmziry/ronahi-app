-- Store each device's selected Ronahî language for localized Push notifications.
ALTER TABLE subscriptions ADD COLUMN language TEXT NOT NULL DEFAULT 'ar';
