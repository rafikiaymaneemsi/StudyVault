export type Module = {
  id: string;
  name: string;
  color: string;
  icon: string;
  parentId: string | null;
  createdAt: string;
  updatedAt: string;
};

export type Document = {
  id: string;
  name: string;
  originalName: string;
  filePath: string;
  mimeType: string;
  fileSize: number;
  pageCount: number;
  sha256: string;
  moduleId: string | null;
  isFavorite: number;
  createdAt: string;
  updatedAt: string;
  lastOpenedAt: string | null;
  deletedAt: string | null;
};

export type Tag = {
  id: string;
  name: string;
  color: string | null;
  createdAt: string;
};
