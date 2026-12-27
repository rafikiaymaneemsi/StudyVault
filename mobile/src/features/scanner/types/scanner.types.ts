export type ScanMode = 'photo' | 'multi' | 'gallery';

export type ScanPage = {
  id: string;
  uri: string;
  originalUri: string;
  width?: number;
  height?: number;
  rotation: number; // degrees
  source: 'camera' | 'gallery';
};

export type ScanSession = {
  pages: ScanPage[];
  mode: ScanMode;
};
