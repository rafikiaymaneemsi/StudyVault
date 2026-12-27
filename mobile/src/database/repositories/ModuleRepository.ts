import { Platform } from 'react-native';
import { getDb } from '../database';
import type { Module } from '../schema';

const isNative = Platform.OS === 'ios' || Platform.OS === 'android';

function nowIso(): string {
  return new Date().toISOString();
}

function makeId(): string {
  return `mod_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export type ModuleWithCount = Module & { documentCount: number };

export const ModuleRepository = {
  create(input: { name: string; color: string; icon: string; parentId?: string | null }): Module {
    const id = makeId();
    const now = nowIso();
    if (!isNative) {
      return { id, name: input.name, color: input.color, icon: input.icon, parentId: input.parentId ?? null, createdAt: now, updatedAt: now };
    }
    const db = getDb();
    db.runSync(
      `INSERT INTO modules (id, name, color, icon, parent_id, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id, input.name, input.color, input.icon, input.parentId ?? null, now, now]
    );
    return {
      id,
      name: input.name,
      color: input.color,
      icon: input.icon,
      parentId: input.parentId ?? null,
      createdAt: now,
      updatedAt: now,
    };
  },

  listRootWithCounts(): ModuleWithCount[] {
    if (!isNative) return [];
    const db = getDb();
    return db.getAllSync<ModuleWithCount>(
      `SELECT m.id, m.name, m.color, m.icon, m.parent_id as parentId, m.created_at as createdAt, m.updated_at as updatedAt,
              (SELECT COUNT(*) FROM documents d WHERE d.module_id = m.id AND d.deleted_at IS NULL) as documentCount
       FROM modules m
       WHERE m.parent_id IS NULL
       ORDER BY m.updated_at DESC`
    );
  },

  listAll(): Module[] {
    if (!isNative) return [];
    const db = getDb();
    return db.getAllSync<Module>(
      `SELECT id, name, color, icon, parent_id as parentId, created_at as createdAt, updated_at as updatedAt
       FROM modules
       ORDER BY updated_at DESC`
    );
  },

  getById(id: string): Module | null {
    if (!isNative) return null;
    const db = getDb();
    return (
      db.getFirstSync<Module>(
        `SELECT id, name, color, icon, parent_id as parentId, created_at as createdAt, updated_at as updatedAt
         FROM modules WHERE id = ?`,
        [id]
      ) ?? null
    );
  },

  count(): number {
    if (!isNative) return 0;
    const db = getDb();
    const row = db.getFirstSync<{ count: number }>(`SELECT COUNT(*) as count FROM modules WHERE parent_id IS NULL`);
    return row?.count ?? 0;
  },

  remove(id: string): void {
    if (!isNative) return;
    const db = getDb();
    db.runSync(`DELETE FROM modules WHERE id = ?`, [id]);
  },
};
