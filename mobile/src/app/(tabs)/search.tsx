import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { SearchBar } from '@/design-system/components/SearchBar';
import { EmptyState } from '@/design-system/components/EmptyState';
import { DocumentRow } from '@/design-system/components/DocumentRow';
import { colors } from '@/design-system/colors';
import { spacing } from '@/design-system/spacing';
import { DocumentRepository, type RecentDocument } from '@/database/repositories/DocumentRepository';
import { ModuleRepository, type ModuleWithCount } from '@/database/repositories/ModuleRepository';

function relativeDate(iso: string): string {
  const date = new Date(iso);
  const diffMs = Date.now() - date.getTime();
  const min = Math.floor(diffMs / 60000);
  if (min < 1) return "À l'instant";
  if (min < 60) return `Il y a ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `Il y a ${h} h`;
  const d = Math.floor(h / 24);
  if (d === 1) return 'Hier';
  return `Il y a ${d} j`;
}

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const [modules, setModules] = useState<ModuleWithCount[]>([]);
  const [allDocs, setAllDocs] = useState<RecentDocument[]>([]);

  useFocusEffect(
    useCallback(() => {
      setModules(ModuleRepository.listRootWithCounts());
      setAllDocs(DocumentRepository.listRecent(200));
    }, [])
  );

  const trimmed = query.trim().toLowerCase();
  const filteredModules = useMemo(() => {
    if (!trimmed) return [];
    return modules.filter((m) => m.name.toLowerCase().includes(trimmed));
  }, [modules, trimmed]);
  const filteredDocs = useMemo(() => {
    if (!trimmed) return [];
    return allDocs.filter((d) => d.name.toLowerCase().includes(trimmed) || (d.moduleName ?? '').toLowerCase().includes(trimmed));
  }, [allDocs, trimmed]);

  const hasQuery = trimmed.length > 0;
  const noResults = hasQuery && filteredModules.length === 0 && filteredDocs.length === 0;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Recherche</Text>
        <SearchBar value={query} onChangeText={setQuery} />

        {!hasQuery ? (
          <EmptyState
            icon="search"
            title="Rechercher un document"
            message="Tapez le nom d'un document ou d'un module pour lancer une recherche."
          />
        ) : noResults ? (
          <EmptyState
            icon="search"
            title="Aucun résultat"
            message={`Aucun résultat pour « ${query.trim()} ». Essayez un autre mot-clé.`}
            actionTitle="Effacer la recherche"
            onActionPress={() => setQuery('')}
          />
        ) : (
          <View style={styles.results}>
            {filteredModules.length > 0 ? (
              <View style={styles.group}>
                <Text style={styles.groupTitle}>Modules</Text>
                {filteredModules.map((m) => (
                  <View key={m.id} style={styles.moduleRow}>
                    <Text style={styles.moduleName}>{m.name}</Text>
                    <Text style={styles.moduleMeta}>{m.documentCount} document{m.documentCount > 1 ? 's' : ''}</Text>
                  </View>
                ))}
              </View>
            ) : null}
            {filteredDocs.length > 0 ? (
              <View style={styles.group}>
                <Text style={styles.groupTitle}>Documents</Text>
                {filteredDocs.map((d) => (
                  <DocumentRow
                    key={d.id}
                    title={d.name}
                    subtitle={`${relativeDate(d.createdAt)} • ${d.moduleName ?? 'Sans module'}`}
                  />
                ))}
              </View>
            ) : null}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.xl, paddingBottom: 110, gap: spacing.lg },
  title: { fontSize: 32, lineHeight: 38, fontWeight: '700', color: colors.textPrimary },
  results: { gap: spacing.xl },
  group: { gap: spacing.sm },
  groupTitle: { fontSize: 18, fontWeight: '700', color: colors.textPrimary, marginBottom: 4 },
  moduleRow: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: spacing.lg, gap: 4 },
  moduleName: { fontSize: 16, fontWeight: '600', color: colors.textPrimary },
  moduleMeta: { fontSize: 13, color: colors.textSecondary },
});
