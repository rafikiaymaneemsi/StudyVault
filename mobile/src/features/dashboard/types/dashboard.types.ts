export type DashboardDocument = {
  id: string;
  name: string;
  moduleName: string | null;
  createdAt: string;
  updatedAt: string;
  lastOpenedAt: string | null;
  pageCount: number;
  isFavorite: number;
};
