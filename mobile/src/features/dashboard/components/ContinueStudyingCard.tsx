import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/design-system/colors';
import type { DashboardDocument } from '../types/dashboard.types';

type Props = {
  document: DashboardDocument | null;
  onPress: (id: string) => void;
};

function relativeDate(iso: string | null): string {
  if (!iso) return 'Consulté récemment';
  const diffMs = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diffMs / 60000);
  if (min < 1) return "Consulté à l'instant";
  if (min < 60) return `Consulté il y a ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `Consulté il y a ${h} h`;
  const d = Math.floor(h / 24);
  if (d === 1) return 'Consulté hier';
  return `Consulté il y a ${d} j`;
}

export function ContinueStudyingCard({ document, onPress }: Props) {
  if (!document) {
    return (
      <View style={styles.emptyCard}>
        <View style={styles.emptyIcon}>
          <Ionicons name="book-outline" size={20} color={colors.gold} />
        </View>
        <View style={styles.emptyTextWrap}>
          <Text style={styles.emptyTitle}>Aucun document consulté</Text>
          <Text style={styles.emptySubtitle}>Ouvre un document pour le retrouver ici.</Text>
        </View>
      </View>
    );
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Reprendre ${document.name}`}
      onPress={() => onPress(document.id)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.pdfBadge}>
        <Text style={styles.pdfText}>PDF</Text>
      </View>
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={1}>{document.name}</Text>
        <Text style={styles.meta} numberOfLines={1}>
          {(document.moduleName ?? 'Sans module') + ' · ' + relativeDate(document.lastOpenedAt)}
        </Text>
        {document.pageCount > 0 ? <Text style={styles.pages}>{document.pageCount} page{document.pageCount > 1 ? 's' : ''}</Text> : null}
      </View>
      <Ionicons name="chevron-forward" size={18} color="#8A8A8A" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 78,
    backgroundColor: colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#EAE8E4',
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  pressed: { opacity: 0.96 },
  pdfBadge: {
    width: 46,
    height: 56,
    borderRadius: 10,
    backgroundColor: '#FCECEC',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#F3D7D7',
  },
  pdfText: { color: colors.pdf, fontSize: 10, fontWeight: '800' },
  content: { flex: 1, gap: 2 },
  title: { fontSize: 15, lineHeight: 20, fontWeight: '700', color: colors.textPrimary },
  meta: { fontSize: 12, lineHeight: 16, color: colors.textSecondary },
  pages: { fontSize: 11, lineHeight: 14, color: '#8A8A8A' },
  emptyCard: {
    minHeight: 72,
    backgroundColor: '#FCFBF8',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#EAE8E4',
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  emptyIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#FFF6E3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTextWrap: { flex: 1, gap: 2 },
  emptyTitle: { fontSize: 14, lineHeight: 18, fontWeight: '600', color: colors.textPrimary },
  emptySubtitle: { fontSize: 12, lineHeight: 16, color: colors.textSecondary },
});
