-- Add last_opened_at for "Continue Studying" (additive migration)
ALTER TABLE documents ADD COLUMN last_opened_at TEXT NULL;
CREATE INDEX IF NOT EXISTS idx_documents_last_opened_at ON documents(last_opened_at);
