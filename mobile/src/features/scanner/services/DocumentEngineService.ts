import { getDocumentEngine, type Corners, type DetectResult } from 'document-engine';

export type { Corners, DetectResult };

export const DocumentEngineService = {
  isAvailable() {
    return getDocumentEngine().isAvailable();
  },

  async detectDocument(imagePath: string): Promise<DetectResult> {
    const engine = getDocumentEngine();
    if (!engine.isAvailable()) return { found: false, reason: 'native_engine_unavailable' };
    return engine.detectDocument(imagePath);
  },

  async correctPerspective(imagePath: string, corners: Corners, outputPath: string): Promise<{ uri: string }> {
    const engine = getDocumentEngine();
    if (!engine.isAvailable()) throw new Error('native_engine_unavailable');
    return engine.correctPerspective(imagePath, corners, outputPath);
  },
};
