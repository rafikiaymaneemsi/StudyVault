import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/design-system/colors';
import type { DashboardDocument } from '../types/dashboard.types';

type Props = {
  document: DashboardDocument;
  onPress: (id: string) => void;
};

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

export function RecentDocumentItem({ document, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Ouvrir ${document.name}`}
      onPress={() => onPress(document.id)}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.pdfBadge}>
        <Text style={styles.pdfText}>PDF</Text>
      </View>
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={1}>{document.name}</Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {relativeDate(document.updatedAt || document.createdAt)} · {document.moduleName ?? 'Sans module'}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color="#9A9A9A" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 62,
    backgroundColor: colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#EAE8E4',
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  pressed: { opacity: 0.96 },
  pdfBadge: {
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: colors.pdf,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pdfText: { color: colors.white, fontSize: 10, fontWeight: '800' },
  content: { flex: 1, gap: 2 },
  title: { fontSize: 15, lineHeight: 20, fontWeight: '700', color: colors.textPrimary },
  subtitle: { fontSize: 12, lineHeight: 16, color: colors.textSecondary },
});
