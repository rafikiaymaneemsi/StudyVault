import React, { useCallback, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/design-system/colors';
import { SearchBar } from '@/design-system/components/SearchBar';
import { DocumentRepository, type RecentDocument } from '@/database/repositories/DocumentRepository';

function relativeDate(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diffMs / 60000);
  if (min < 1) return "À l'instant";
  if (min < 60) return `Il y a ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `Il y a ${h} h`;
  const d = Math.floor(h / 24);
  if (d === 1) return 'Hier';
  return `Il y a ${d} j`;
}

export default function DocumentsScreen() {
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<RecentDocument[]>([]);

  useFocusEffect(useCallback(() => {
    setItems(DocumentRepository.listRecent(200));
  }, []));

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((d) => d.name.toLowerCase().includes(q) || (d.moduleName ?? '').toLowerCase().includes(q));
  }, [items, query]);

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <Stack.Screen options={{ title: 'Tous les documents', headerShown: true }} />
      <View style={styles.container}>
        <SearchBar value={query} onChangeText={setQuery} placeholder="Rechercher un document..." />
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={styles.empty}>Aucun document.</Text>}
          renderItem={({ item }) => (
            <Pressable style={styles.row} onPress={() => router.push(`/document/${item.id}`)}>
              <View style={styles.pdfBadge}><Text style={styles.pdfText}>PDF</Text></View>
              <View style={styles.content}>
                <Text style={styles.title} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.subtitle} numberOfLines={1}>{relativeDate(item.updatedAt || item.createdAt)} · {item.moduleName ?? 'Sans module'}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#9A9A9A" />
            </Pressable>
          )}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, padding: 20, gap: 14 },
  list: { gap: 8, paddingBottom: 24 },
  row: { minHeight: 62, backgroundColor: colors.surface, borderRadius: 18, borderWidth: 1, borderColor: '#EAE8E4', paddingHorizontal: 12, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 12 },
  pdfBadge: { width: 42, height: 42, borderRadius: 10, backgroundColor: colors.pdf, alignItems: 'center', justifyContent: 'center' },
  pdfText: { color: '#fff', fontSize: 10, fontWeight: '800' },
  content: { flex: 1, gap: 2 },
  title: { fontSize: 15, lineHeight: 20, fontWeight: '700', color: colors.textPrimary },
  subtitle: { fontSize: 12, lineHeight: 16, color: colors.textSecondary },
  empty: { fontSize: 14, color: colors.textSecondary, paddingVertical: 24, textAlign: 'center' },
});
