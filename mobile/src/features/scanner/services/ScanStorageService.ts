import { Directory, File, Paths } from 'expo-file-system';
import * as Crypto from 'expo-crypto';

const ROOT = new Directory(Paths.document, 'StudyVault');
const DOCS_DIR = new Directory(ROOT, 'Documents');
const TMP_DIR = new Directory(ROOT, 'Temporary');

function ensureDir(dir: Directory) {
  if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
}

function toHex(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let hex = '';
  for (let i = 0; i < bytes.length; i++) hex += bytes[i].toString(16).padStart(2, '0');
  return hex;
}

export const ScanStorageService = {
  async ensureBaseDirs() {
    ensureDir(ROOT);
    ensureDir(DOCS_DIR);
    ensureDir(TMP_DIR);
  },

  async persistPdf(tempUri: string, documentId: string): Promise<{ uri: string; size: number; sha256: string }> {
    await this.ensureBaseDirs();
    const src = new File(tempUri);
    if (!src.exists) throw new Error('Fichier PDF temporaire introuvable.');
    const dest = new File(DOCS_DIR, `${documentId}.pdf`);
    if (dest.exists) dest.delete();
    src.copy(dest);
    const size = dest.size ?? 0;
    if (!dest.exists || size <= 0) throw new Error('La copie du PDF a échoué.');

    let sha256 = '';
    try {
      const ab = await dest.arrayBuffer();
      const digest = await Crypto.digest(Crypto.CryptoDigestAlgorithm.SHA256, new Uint8Array(ab));
      sha256 = toHex(digest);
    } catch {
      // Hash optional: do not block save if hashing fails.
      sha256 = '';
    }

    try { if (src.exists) src.delete(); } catch { /* best effort */ }
    return { uri: dest.uri, size, sha256 };
  },

  async cleanupTempFiles(uris: string[]) {
    for (const uri of uris) {
      try {
        const f = new File(uri);
        if (f.exists) f.delete();
      } catch { /* ignore */ }
    }
  },
};
