-- Additive migration for My Home (/home) room layouts and optional synced coin wallet
-- Safe, non-destructive: uses ADD COLUMN IF NOT EXISTS only. Never edits or deletes existing columns.

ALTER TABLE public.children
  ADD COLUMN IF NOT EXISTS coins INTEGER NOT NULL DEFAULT 10;

ALTER TABLE public.children
  ADD COLUMN IF NOT EXISTS home_layout JSONB DEFAULT NULL;
