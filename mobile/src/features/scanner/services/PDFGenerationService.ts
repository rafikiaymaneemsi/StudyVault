import * as Print from 'expo-print';
import * as FileSystem from 'expo-file-system';

function escapeHtml(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export const PDFGenerationService = {
  async generateFromImages(imageUris: string[]): Promise<{ uri: string; pageCount: number }> {
    if (imageUris.length === 0) throw new Error('Aucune page à exporter.');
    const pages = imageUris
      .map((uri) => `<div class="page"><img src="${escapeHtml(uri)}" /></div>`)
      .join('\n');
    const html = `<!doctype html><html><head><meta charset="utf-8" />
      <style>
        @page { margin: 0; }
        html,body{margin:0;padding:0;background:#fff;}
        .page{width:100vw;height:100vh;page-break-after:always;display:flex;align-items:center;justify-content:center;overflow:hidden;}
        .page:last-child{page-break-after:auto;}
        img{width:100%;height:100%;object-fit:contain;display:block;background:#fff;}
      </style></head><body>${pages}</body></html>`;
    const { uri } = await Print.printToFileAsync({ html, base64: false });
    const info = await FileSystem.getInfoAsync(uri);
    if (!info.exists) throw new Error('Le PDF généré est introuvable.');
    return { uri, pageCount: imageUris.length };
  },
};
