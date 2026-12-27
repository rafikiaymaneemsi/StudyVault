import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { BrandLogoMark, BrandWordmark } from '@/design-system/components/BrandHeader';
import { colors } from '@/design-system/colors';
import { spacing } from '@/design-system/spacing';
import { radius } from '@/design-system/radius';

function InfoRow({ icon, title, subtitle }: { icon: keyof typeof Ionicons.glyphMap; title: string; subtitle?: string }) {
  return (
    <View style={styles.row}>
      <Ionicons name={icon} size={20} color={colors.primary} style={styles.rowIcon} />
      <View style={styles.rowText}>
        <Text style={styles.rowTitle}>{title}</Text>
        {subtitle ? <Text style={styles.rowSubtitle}>{subtitle}</Text> : null}
      </View>
    </View>
  );
}

export default function SettingsScreen() {
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Paramètres</Text>

        <View style={styles.card}>
          <View style={styles.brandRow}>
            <BrandLogoMark size={52} />
            <View>
              <BrandWordmark fontSize={28} />
              <Text style={styles.version}>Version 1.0.0</Text>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>Confidentialité</Text>
          <InfoRow icon="cloud-offline-outline" title="100 % hors ligne" subtitle="Aucun serveur, aucune synchronisation cloud." />
          <InfoRow icon="phone-portrait-outline" title="Données sur cet appareil" subtitle="Vos documents restent stockés localement." />
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionLabel}>À venir</Text>
          <InfoRow icon="lock-closed-outline" title="Face ID / verrouillage" subtitle="Phase ultérieure." />
          <InfoRow icon="trash-outline" title="Corbeille" subtitle="Phase ultérieure." />
          <InfoRow icon="server-outline" title="Gestion du stockage" subtitle="Phase ultérieure." />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.xl, paddingBottom: 110, gap: spacing.lg },
  title: { fontSize: 32, lineHeight: 38, fontWeight: '700', color: colors.textPrimary },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.lg,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  version: { marginTop: 4, fontSize: 13, color: colors.textSecondary },
  sectionLabel: { fontSize: 13, fontWeight: '700', color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.4 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  rowIcon: { marginTop: 2, width: 22 },
  rowText: { flex: 1, gap: 2 },
  rowTitle: { fontSize: 16, lineHeight: 21, fontWeight: '500', color: colors.textPrimary },
  rowSubtitle: { fontSize: 13, lineHeight: 18, color: colors.textSecondary },
});
