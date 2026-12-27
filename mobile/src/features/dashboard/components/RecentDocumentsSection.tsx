import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SectionHeader } from '@/design-system/components/SectionHeader';
import { colors } from '@/design-system/colors';
import type { DashboardDocument } from '../types/dashboard.types';
import { RecentDocumentItem } from './RecentDocumentItem';

type Props = {
  documents: DashboardDocument[];
  onPressDocument: (id: string) => void;
  onPressSeeAll: () => void;
};

export function RecentDocumentsSection({ documents, onPressDocument, onPressSeeAll }: Props) {
  return (
    <View style={styles.section}>
      <SectionHeader title="Documents récents" actionTitle="Tout voir" onActionPress={onPressSeeAll} />
      {documents.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Aucun document</Text>
          <Text style={styles.emptyText}>Scanne ou importe ton premier PDF pour le voir ici.</Text>
        </View>
      ) : (
        <View style={styles.list}>
          {documents.map((doc) => (
            <RecentDocumentItem key={doc.id} document={doc} onPress={onPressDocument} />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10 },
  list: { gap: 8 },
  emptyCard: {
    minHeight: 72,
    backgroundColor: '#FCFBF8',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#EAE8E4',
    paddingHorizontal: 14,
    paddingVertical: 14,
    justifyContent: 'center',
    gap: 4,
  },
  emptyTitle: { fontSize: 14, lineHeight: 18, fontWeight: '600', color: colors.textPrimary },
  emptyText: { fontSize: 12, lineHeight: 16, color: colors.textSecondary },
});
