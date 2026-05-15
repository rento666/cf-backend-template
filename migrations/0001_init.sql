-- Migration: 0001_init
-- Created at: 2026-05-15

CREATE TABLE IF NOT EXISTS `users` (
  `id` TEXT PRIMARY KEY NOT NULL,
  `name` TEXT NOT NULL,
  `email` TEXT NOT NULL UNIQUE,
  `role` TEXT NOT NULL DEFAULT 'user' CHECK(`role` IN ('admin', 'user')),
  `created_at` INTEGER,
  `updated_at` INTEGER
);

CREATE INDEX IF NOT EXISTS `users_email_idx` ON `users` (`email`);
