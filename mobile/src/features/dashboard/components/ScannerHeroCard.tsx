import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/design-system/colors';

type Props = {
  onPress: () => void;
};

export function ScannerHeroCard({ onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Ouvrir le scanner"
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.left}>
        <Text style={styles.label}>SCANNER</Text>
        <Text style={styles.title}>Numériser un document</Text>
        <Text style={styles.description}>Transforme tes TD et TP en PDF en quelques secondes.</Text>
        <View style={styles.ctaRow}>
          <Text style={styles.ctaText}>Ouvrir le scanner</Text>
          <Ionicons name="arrow-forward" size={16} color={colors.gold} />
        </View>
      </View>

      <View style={styles.right} pointerEvents="none">
        <View style={styles.docBack} />
        <View style={styles.docFront}>
          <View style={styles.docLineLg} />
          <View style={styles.docLineMd} />
          <View style={styles.docLineSm} />
          <View style={[styles.corner, styles.cornerTL]} />
          <View style={[styles.corner, styles.cornerTR]} />
          <View style={[styles.corner, styles.cornerBL]} />
          <View style={[styles.corner, styles.cornerBR]} />
        </View>
        <View style={styles.cameraBadge}>
          <Ionicons name="camera-outline" size={20} color={colors.primary} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 156,
    backgroundColor: '#171717',
    borderRadius: 22,
    padding: 18,
    flexDirection: 'row',
    gap: 12,
    overflow: 'hidden',
  },
  pressed: { opacity: 0.97, transform: [{ scale: 0.998 }] },
  left: { flex: 1, justifyContent: 'center' },
  label: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '700',
    color: colors.gold,
    letterSpacing: 1.1,
    marginBottom: 8,
  },
  title: {
    fontSize: 21,
    lineHeight: 26,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
    color: '#CFCFCF',
    maxWidth: 220,
  },
  ctaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 14,
  },
  ctaText: {
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '600',
    color: colors.gold,
  },
  right: {
    width: 118,
    alignItems: 'center',
    justifyContent: 'center',
  },
  docBack: {
    position: 'absolute',
    width: 78,
    height: 100,
    borderRadius: 10,
    backgroundColor: '#2A2A2A',
    transform: [{ rotate: '-10deg' }, { translateX: -8 }],
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  docFront: {
    width: 84,
    height: 108,
    borderRadius: 10,
    backgroundColor: '#F7F6F3',
    paddingHorizontal: 12,
    paddingVertical: 18,
    gap: 8,
    borderWidth: 1,
    borderColor: '#EAE8E4',
  },
  docLineLg: { width: 44, height: 5, borderRadius: 3, backgroundColor: '#D8D8D8' },
  docLineMd: { width: 56, height: 5, borderRadius: 3, backgroundColor: '#E2E2E2' },
  docLineSm: { width: 48, height: 5, borderRadius: 3, backgroundColor: '#E8E8E8' },
  corner: { position: 'absolute', width: 14, height: 14, borderColor: colors.gold },
  cornerTL: { top: 8, left: 8, borderTopWidth: 2, borderLeftWidth: 2, borderTopLeftRadius: 3 },
  cornerTR: { top: 8, right: 8, borderTopWidth: 2, borderRightWidth: 2, borderTopRightRadius: 3 },
  cornerBL: { bottom: 8, left: 8, borderBottomWidth: 2, borderLeftWidth: 2, borderBottomLeftRadius: 3 },
  cornerBR: { bottom: 8, right: 8, borderBottomWidth: 2, borderRightWidth: 2, borderBottomRightRadius: 3 },
  cameraBadge: {
    position: 'absolute',
    right: 0,
    bottom: 6,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#171717',
  },
});
