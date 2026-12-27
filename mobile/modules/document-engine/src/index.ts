export type Point = { x: number; y: number };
export type Corners = { tl: Point; tr: Point; br: Point; bl: Point };
export type DetectResult = { found: boolean; corners?: Corners; confidence?: number; reason?: string };

export interface DocumentEngineApi {
  isAvailable(): boolean;
  detectDocument(imagePath: string): Promise<DetectResult>;
  correctPerspective(imagePath: string, corners: Corners, outputPath: string): Promise<{ uri: string }>;
}

const unavailable: DocumentEngineApi = {
  isAvailable: () => false,
  async detectDocument() { return { found: false, reason: "native_engine_unavailable" }; },
  async correctPerspective() { throw new Error("native_engine_unavailable"); },
};

export function getDocumentEngine(): DocumentEngineApi {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const Native = require("./NativeDocumentEngine").default;
    if (Native?.detectDocument) return Native as DocumentEngineApi;
  } catch {}
  return unavailable;
}
