import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../colors';

type Props = {
  name: string;
  documentCount: number;
  iconName: keyof typeof Ionicons.glyphMap;
  accentColor: string;
  onPress?: () => void;
};

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

const FALLBACK = '#DDAA39';

export function ModuleCard({ name, documentCount, iconName, accentColor, onPress }: Props) {
  const accent = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(accentColor) ? accentColor : FALLBACK;
  const bgTint = hexToRgba(accent, 0.10);
  const corner = hexToRgba(accent, 0.32);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${name}, ${documentCount} documents`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, { backgroundColor: bgTint }, pressed && styles.pressed]}
    >
      <View style={[styles.cornerAccent, { backgroundColor: corner }]} />
      <View style={styles.topRow}>
        <View style={styles.iconBox}>
          <Ionicons name={iconName} size={20} color={colors.white} />
        </View>
      </View>
      <View style={styles.body}>
        <View style={styles.textBlock}>
          <Text style={styles.name} numberOfLines={1}>{name}</Text>
          <Text style={styles.count}>{documentCount} document{documentCount > 1 ? 's' : ''}</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color="#8A8A8A" style={styles.chevron} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: 96,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#EAE8E4',
    paddingHorizontal: 12,
    paddingVertical: 10,
    overflow: 'hidden',
  },
  pressed: {
    opacity: 0.96,
  },
  cornerAccent: {
    position: 'absolute',
    top: -10,
    right: -10,
    width: 64,
    height: 64,
    borderRadius: 32,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#2F3A45',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 10,
  },
  textBlock: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  count: {
    fontSize: 12,
    lineHeight: 16,
    color: colors.textSecondary,
  },
  chevron: {
    marginBottom: 2,
  },
});
