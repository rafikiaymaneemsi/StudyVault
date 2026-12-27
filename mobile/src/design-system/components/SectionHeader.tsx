import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../colors';

type Props = {
  title: string;
  actionTitle?: string;
  onActionPress?: () => void;
};

export function SectionHeader({ title, actionTitle = 'Tout voir', onActionPress }: Props) {
  return (
    <View style={styles.row}>
      <Text style={styles.title}>{title}</Text>
      {actionTitle ? (
        <Pressable onPress={onActionPress} disabled={!onActionPress} hitSlop={8} style={styles.action}>
          <Text style={[styles.actionText, !onActionPress && styles.actionDisabled]}>{actionTitle}</Text>
          <Ionicons name="chevron-forward" size={14} color={colors.textSecondary} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 12,
  },
  title: {
    fontSize: 19,
    lineHeight: 24,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actionText: {
    fontSize: 14,
    lineHeight: 18,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  actionDisabled: {
    opacity: 0.9,
  },
});
