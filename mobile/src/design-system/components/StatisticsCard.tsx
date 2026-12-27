import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../colors';

type Icon =
  | { kind: 'ion'; name: keyof typeof Ionicons.glyphMap; color: string }
  | { kind: 'badge'; label: string; color: string };

type Props = {
  title: string;
  value: number;
  icon: Icon;
};

export function StatisticsCard({ title, value, icon }: Props) {
  return (
    <View style={styles.card} accessibilityLabel={`${title}: ${value}`}>
      <View style={styles.iconWrap}>
        {icon.kind === 'ion' ? (
          <Ionicons name={icon.name} size={20} color={icon.color} />
        ) : (
          <View style={[styles.badge, { backgroundColor: icon.color }]}>
            <Text style={styles.badgeText}>{icon.label}</Text>
          </View>
        )}
      </View>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.title} numberOfLines={1}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 72,
    minHeight: 85,
    backgroundColor: '#FCFBF8',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#EAE8E4',
    paddingVertical: 10,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  iconWrap: {
    minHeight: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: {
    fontSize: 18,
    lineHeight: 22,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  title: {
    fontSize: 13,
    lineHeight: 16,
    color: colors.textSecondary,
    fontWeight: '400',
  },
  badge: {
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 3,
    minHeight: 20,
    justifyContent: 'center',
  },
  badgeText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
});
