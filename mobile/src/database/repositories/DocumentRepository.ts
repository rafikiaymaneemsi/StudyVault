import { getDb } from '../database';

export type RecentDocument = {
  id: string;
  name: string;
  moduleName: string | null;
  createdAt: string;
  updatedAt: string;
  lastOpenedAt: string | null;
  pageCount: number;
  isFavorite: number;
};

export type CreateDocumentInput = {
  name: string;
  originalName: string;
  filePath: string;
  mimeType?: string;
  fileSize?: number;
  pageCount?: number;
  sha256?: string;
  moduleId?: string | null;
};

function nowIso() { return new Date().toISOString(); }
function makeId() { return `doc_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`; }

export const DocumentRepository = {
  countAll(): number {
    const db = getDb();
    const row = db.getFirstSync<{ count: number }>(
      `SELECT COUNT(*) as count FROM documents WHERE deleted_at IS NULL`
    );
    return row?.count ?? 0;
  },

  countPdf(): number {
    const db = getDb();
    const row = db.getFirstSync<{ count: number }>(
      `SELECT COUNT(*) as count FROM documents WHERE deleted_at IS NULL AND lower(mime_type) = 'application/pdf'`
    );
    return row?.count ?? 0;
  },

  countFavorites(): number {
    const db = getDb();
    const row = db.getFirstSync<{ count: number }>(
      `SELECT COUNT(*) as count FROM documents WHERE deleted_at IS NULL AND is_favorite = 1`
    );
    return row?.count ?? 0;
  },

  listRecent(limit = 10): RecentDocument[] {
    const db = getDb();
    return db.getAllSync<RecentDocument>(
      `SELECT d.id, d.name, m.name as moduleName, d.created_at as createdAt, d.updated_at as updatedAt,
              d.last_opened_at as lastOpenedAt, d.page_count as pageCount, d.is_favorite as isFavorite
       FROM documents d
       LEFT JOIN modules m ON m.id = d.module_id
       WHERE d.deleted_at IS NULL
       ORDER BY d.updated_at DESC
       LIMIT ?`,
      [limit]
    );
  },

  listFavorites(): RecentDocument[] {
    const db = getDb();
    return db.getAllSync<RecentDocument>(
      `SELECT d.id, d.name, m.name as moduleName, d.created_at as createdAt, d.updated_at as updatedAt,
              d.last_opened_at as lastOpenedAt, d.page_count as pageCount, d.is_favorite as isFavorite
       FROM documents d
       LEFT JOIN modules m ON m.id = d.module_id
       WHERE d.deleted_at IS NULL AND d.is_favorite = 1
       ORDER BY d.updated_at DESC`
    );
  },

  getLastOpened(): RecentDocument | null {
    const db = getDb();
    return (
      db.getFirstSync<RecentDocument>(
        `SELECT d.id, d.name, m.name as moduleName, d.created_at as createdAt, d.updated_at as updatedAt,
                d.last_opened_at as lastOpenedAt, d.page_count as pageCount, d.is_favorite as isFavorite
         FROM documents d
         LEFT JOIN modules m ON m.id = d.module_id
         WHERE d.deleted_at IS NULL AND d.last_opened_at IS NOT NULL
         ORDER BY d.last_opened_at DESC
         LIMIT 1`
      ) ?? null
    );
  },

  getById(id: string): (RecentDocument & { filePath: string }) | null {
    const db = getDb();
    return (
      db.getFirstSync<RecentDocument & { filePath: string }>(
        `SELECT d.id, d.name, m.name as moduleName, d.file_path as filePath, d.created_at as createdAt, d.updated_at as updatedAt,
                d.last_opened_at as lastOpenedAt, d.page_count as pageCount, d.is_favorite as isFavorite
         FROM documents d
         LEFT JOIN modules m ON m.id = d.module_id
         WHERE d.id = ? AND d.deleted_at IS NULL
         LIMIT 1`,
        [id]
      ) ?? null
    );
  },

  create(input: CreateDocumentInput) {
    const db = getDb();
    const id = makeId();
    const now = nowIso();
    db.runSync(
      `INSERT INTO documents (id, name, original_name, file_path, mime_type, file_size, page_count, sha256, module_id, is_favorite, created_at, updated_at, last_opened_at, deleted_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, NULL, NULL)`,
      [
        id,
        input.name,
        input.originalName,
        input.filePath,
        input.mimeType ?? 'application/pdf',
        input.fileSize ?? 0,
        input.pageCount ?? 0,
        input.sha256 ?? '',
        input.moduleId ?? null,
        now,
        now,
      ]
    );
    return { id, createdAt: now, updatedAt: now };
  },

  rename(id: string, name: string) {
    const db = getDb();
    db.runSync(`UPDATE documents SET name = ?, updated_at = ? WHERE id = ? AND deleted_at IS NULL`, [name.trim(), nowIso(), id]);
  },

  softDelete(id: string) {
    const db = getDb();
    const now = nowIso();
    db.runSync(`UPDATE documents SET deleted_at = ?, updated_at = ? WHERE id = ?`, [now, now, id]);
  },

  markOpened(id: string): void {
    const db = getDb();
    const now = new Date().toISOString();
    db.runSync(`UPDATE documents SET last_opened_at = ?, updated_at = ? WHERE id = ?`, [now, now, id]);
  },

  toggleFavorite(id: string): void {
    const db = getDb();
    db.runSync(
      `UPDATE documents SET is_favorite = CASE WHEN is_favorite = 1 THEN 0 ELSE 1 END, updated_at = ? WHERE id = ?`,
      [new Date().toISOString(), id]
    );
  },

  search(query: string): RecentDocument[] {
    const db = getDb();
    const q = `%${query.trim()}%`;
    return db.getAllSync<RecentDocument>(
      `SELECT d.id, d.name, m.name as moduleName, d.created_at as createdAt, d.updated_at as updatedAt,
              d.last_opened_at as lastOpenedAt, d.page_count as pageCount, d.is_favorite as isFavorite
       FROM documents d
       LEFT JOIN modules m ON m.id = d.module_id
       WHERE d.deleted_at IS NULL AND (d.name LIKE ? OR m.name LIKE ?)
       ORDER BY d.updated_at DESC
       LIMIT 50`,
      [q, q]
    );
  },
};
