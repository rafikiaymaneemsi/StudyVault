import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../colors';
import { radius } from '../radius';
import { spacing } from '../spacing';
import { typography } from '../typography';

type Props = {
  title: string;
  onPress: () => void;
  trailingIcon?: keyof typeof Ionicons.glyphMap;
  loading?: boolean;
  style?: ViewStyle;
};

export function PrimaryButton({ title, onPress, trailingIcon = 'chevron-forward', loading = false, style }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      disabled={loading}
      style={({ pressed }) => [styles.button, pressed && styles.pressed, loading && styles.disabled, style]}
    >
      <Text style={styles.title}>{title}</Text>
      {loading ? (
        <ActivityIndicator color={colors.white} />
      ) : trailingIcon ? (
        <Ionicons name={trailingIcon} size={20} color={colors.white} style={styles.icon} />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 58,
    borderRadius: 18,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }],
  },
  disabled: {
    opacity: 0.8,
  },
  title: {
    ...typography.button,
    fontSize: 18,
  },
  icon: {
    marginTop: 1,
  },
});
