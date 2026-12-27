import type { ScanMode, ScanPage } from '../types/scanner.types';

type Listener = () => void;
type Snapshot = { mode: ScanMode; pages: ScanPage[] };

function makeId() { return `page_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`; }

class ScanSessionStore {
  mode: ScanMode = 'photo';
  pages: ScanPage[] = [];
  private listeners = new Set<Listener>();
  private snapshot: Snapshot = { mode: this.mode, pages: this.pages };

  subscribe = (fn: Listener) => { this.listeners.add(fn); return () => this.listeners.delete(fn); };
  private emit() {
    this.snapshot = { mode: this.mode, pages: this.pages };
    this.listeners.forEach((fn) => fn());
  }
  getSnapshot = () => this.snapshot;

  setMode(mode: ScanMode) { this.mode = mode; this.emit(); }
  addPages(uris: { uri: string; width?: number; height?: number }[], source: ScanPage['source'], replace = false) {
    const next = uris.map((u) => ({ id: makeId(), uri: u.uri, originalUri: u.uri, width: u.width, height: u.height, rotation: 0, source }));
    this.pages = replace ? next : [...this.pages, ...next];
    this.emit();
  }
  removePage(id: string) { this.pages = this.pages.filter((p) => p.id !== id); this.emit(); }
  movePage(id: string, dir: -1 | 1) {
    const idx = this.pages.findIndex((p) => p.id === id); if (idx < 0) return;
    const j = idx + dir; if (j < 0 || j >= this.pages.length) return;
    const copy = [...this.pages]; const [item] = copy.splice(idx, 1); copy.splice(j, 0, item); this.pages = copy; this.emit();
  }
  replacePage(id: string, patch: Partial<ScanPage>) { this.pages = this.pages.map((p) => p.id === id ? { ...p, ...patch } : p); this.emit(); }
  resetPage(id: string) { this.pages = this.pages.map((p) => p.id === id ? { ...p, uri: p.originalUri, rotation: 0 } : p); this.emit(); }
  clear() { this.pages = []; this.emit(); }
}

export const scanSessionStore = new ScanSessionStore();
