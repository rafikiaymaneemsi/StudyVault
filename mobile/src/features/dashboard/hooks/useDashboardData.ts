import { useCallback, useMemo, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { DocumentRepository, type RecentDocument } from '@/database/repositories/DocumentRepository';
import { ModuleRepository } from '@/database/repositories/ModuleRepository';

export function useDashboardData(query: string) {
  const [recent, setRecent] = useState<RecentDocument[]>([]);
  const [lastOpened, setLastOpened] = useState<RecentDocument | null>(null);
  const [moduleNames, setModuleNames] = useState<string[]>([]);

  const load = useCallback(() => {
    setRecent(DocumentRepository.listRecent(4));
    setLastOpened(DocumentRepository.getLastOpened());
    setModuleNames(ModuleRepository.listAll().map((m) => m.name));
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const trimmed = query.trim().toLowerCase();
  const searchResults = useMemo(() => {
    if (!trimmed) return { documents: [] as RecentDocument[], modules: [] as string[] };
    return {
      documents: DocumentRepository.search(trimmed).slice(0, 5),
      modules: moduleNames.filter((n) => n.toLowerCase().includes(trimmed)).slice(0, 4),
    };
  }, [trimmed, moduleNames]);

  return { recent, lastOpened, searchResults, isSearching: trimmed.length > 0, reload: load };
}
