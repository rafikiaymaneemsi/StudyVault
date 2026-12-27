import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { EmptyState } from '@/design-system/components/EmptyState';
import { DocumentRow } from '@/design-system/components/DocumentRow';
import { colors } from '@/design-system/colors';
import { spacing } from '@/design-system/spacing';
import { DocumentRepository, type RecentDocument } from '@/database/repositories/DocumentRepository';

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

export default function FavoritesScreen() {
  const [favorites, setFavorites] = useState<RecentDocument[]>([]);

  useFocusEffect(
    useCallback(() => {
      setFavorites(DocumentRepository.listFavorites());
    }, [])
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Favoris</Text>

        {favorites.length === 0 ? (
          <EmptyState
            icon="star-outline"
            title="Aucun favori"
            message="Ajoutez un document en favori pour le retrouver rapidement ici."
          />
        ) : (
          <View style={styles.list}>
            {favorites.map((d) => (
              <DocumentRow
                key={d.id}
                title={d.name}
                subtitle={`${relativeDate(d.createdAt)} • ${d.moduleName ?? 'Sans module'}`}
              />
            ))}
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
  list: { gap: spacing.sm },
});
