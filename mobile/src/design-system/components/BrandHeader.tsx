import React from 'react';
import { Image, ImageStyle, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../colors';

type LogoProps = {
  size?: number;
  style?: ImageStyle;
};

export function BrandLogoMark({ size = 44, style }: LogoProps) {
  const borderRadius = Math.round(size * 0.24);
  return (
    <Image
      source={require('@/assets/brand/studyvault-logo.png')}
      accessibilityLabel="Logo StudyVault"
      style={[{ width: size, height: size, borderRadius }, style]}
      resizeMode="cover"
    />
  );
}

type WordmarkProps = {
  fontSize?: number;
  showUnderline?: boolean;
  align?: 'left' | 'center';
};

export function BrandWordmark({ fontSize = 30, showUnderline = false, align = 'left' }: WordmarkProps) {
  const underlineWidth = Math.max(44, fontSize * 1.3);
  const underlineHeight = fontSize >= 40 ? 4 : 3;
  return (
    <View style={[styles.wordmarkWrap, align === 'center' && styles.wordmarkCenter]} accessibilityLabel="StudyVault">
      <View style={styles.wordmarkRow}>
        <Text style={[styles.study, { fontSize, lineHeight: Math.round(fontSize * 1.15) }]}>Study</Text>
        <Text style={[styles.vault, { fontSize, lineHeight: Math.round(fontSize * 1.15) }]}>Vault</Text>
      </View>
      {showUnderline ? (
        <View style={styles.underlineRow}>
          <View style={{ width: fontSize * 2.2 }} />
          <View style={[styles.underline, { width: underlineWidth, height: underlineHeight }]} />
        </View>
      ) : null}
    </View>
  );
}

type HeaderProps = {
  onSettingsPress?: () => void;
};

export function BrandHeader({ onSettingsPress }: HeaderProps) {
  return (
    <View style={styles.headerRow}>
      <View style={styles.brandLeft}>
        <BrandLogoMark size={55} />
        <BrandWordmark fontSize={29} />
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Paramètres"
        onPress={onSettingsPress}
        hitSlop={8}
        style={styles.settingsButton}
      >
        <Ionicons name="settings-outline" size={24} color={colors.primary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wordmarkWrap: {
    alignSelf: 'flex-start',
  },
  wordmarkCenter: {
    alignSelf: 'center',
    alignItems: 'center',
  },
  wordmarkRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  study: {
    color: colors.primary,
    fontWeight: '700',
  },
  vault: {
    color: colors.gold,
    fontWeight: '700',
  },
  underlineRow: {
    flexDirection: 'row',
    marginTop: 6,
  },
  underline: {
    backgroundColor: colors.gold,
    borderRadius: 2,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingsButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
