const memorySettings = new Map<string, string>();

const webDb = {
  execSync: (_sql?: string) => {},
  runSync: (_sql?: string, _args?: unknown[]) => ({ changes: 0, lastInsertRowId: 0 }),
  getAllSync: <T>(_sql?: string, _args?: unknown[]) => [] as T[],
  getFirstSync: <T>(_sql?: string, _args?: unknown[]) => null as T | null,
};

export function getDb(): any {
  return webDb;
}

export function initializeDatabase(): void {
  // Web preview: no-op (no SQLite WASM dependency).
}

export function getSetting(key: string): string | null {
  return memorySettings.get(key) ?? null;
}

export function setSetting(key: string, value: string): void {
  memorySettings.set(key, value);
}

export function hasCompletedWelcome(): boolean {
  return getSetting('has_completed_welcome') === 'true';
}

export function markWelcomeCompleted(): void {
  setSetting('has_completed_welcome', 'true');
}
