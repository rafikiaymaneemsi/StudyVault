import * as SQLite from 'expo-sqlite';

let _db: SQLite.SQLiteDatabase | null = null;

export function getDb(): SQLite.SQLiteDatabase {
  if (!_db) {
    _db = SQLite.openDatabaseSync('studyvault.db');
  }
  return _db;
}

function columnExists(db: SQLite.SQLiteDatabase, table: string, column: string): boolean {
  const rows = db.getAllSync<{ name: string }>(`PRAGMA table_info(${table});`);
  return rows.some((r) => r.name === column);
}

export function initializeDatabase(): void {
  const db = getDb();
  db.execSync('PRAGMA foreign_keys = ON;');
  db.execSync('PRAGMA journal_mode = WAL;');

  db.execSync(`
    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );
  `);

  db.execSync(`
    CREATE TABLE IF NOT EXISTS modules (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      color TEXT NOT NULL,
      icon TEXT NOT NULL,
      parent_id TEXT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (parent_id) REFERENCES modules(id) ON DELETE SET NULL
    );
  `);

  db.execSync(`
    CREATE TABLE IF NOT EXISTS documents (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      original_name TEXT NOT NULL,
      file_path TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      file_size INTEGER NOT NULL DEFAULT 0,
      page_count INTEGER NOT NULL DEFAULT 0,
      sha256 TEXT NOT NULL DEFAULT '',
      module_id TEXT NULL,
      is_favorite INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      last_opened_at TEXT NULL,
      deleted_at TEXT NULL,
      FOREIGN KEY (module_id) REFERENCES modules(id) ON DELETE SET NULL
    );
  `);

  db.execSync(`
    CREATE TABLE IF NOT EXISTS tags (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      color TEXT NULL,
      created_at TEXT NOT NULL
    );
  `);

  db.execSync(`
    CREATE TABLE IF NOT EXISTS document_tags (
      document_id TEXT NOT NULL,
      tag_id TEXT NOT NULL,
      PRIMARY KEY (document_id, tag_id),
      FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE,
      FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
    );
  `);

  if (!columnExists(db, 'documents', 'last_opened_at')) {
    db.execSync(`ALTER TABLE documents ADD COLUMN last_opened_at TEXT NULL;`);
  }

  db.execSync(`CREATE INDEX IF NOT EXISTS idx_documents_module_id ON documents(module_id);`);
  db.execSync(`CREATE INDEX IF NOT EXISTS idx_documents_created_at ON documents(created_at);`);
  db.execSync(`CREATE INDEX IF NOT EXISTS idx_documents_last_opened_at ON documents(last_opened_at);`);
  db.execSync(`CREATE INDEX IF NOT EXISTS idx_documents_is_favorite ON documents(is_favorite);`);
  db.execSync(`CREATE INDEX IF NOT EXISTS idx_documents_deleted_at ON documents(deleted_at);`);
  db.execSync(`CREATE INDEX IF NOT EXISTS idx_modules_parent_id ON modules(parent_id);`);
}

export function getSetting(key: string): string | null {
  const row = getDb().getFirstSync<{ value: string }>('SELECT value FROM app_settings WHERE key = ?', [key]);
  return row?.value ?? null;
}

export function setSetting(key: string, value: string): void {
  getDb().runSync('INSERT OR REPLACE INTO app_settings (key, value) VALUES (?, ?)', [key, value]);
}

export function hasCompletedWelcome(): boolean {
  return getSetting('has_completed_welcome') === 'true';
}

export function markWelcomeCompleted(): void {
  setSetting('has_completed_welcome', 'true');
}
