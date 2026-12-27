import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { BrandLogoMark, BrandWordmark } from '@/design-system/components/BrandHeader';
import { PrimaryButton } from '@/design-system/components/PrimaryButton';
import { colors } from '@/design-system/colors';
import { spacing } from '@/design-system/spacing';
import { shadows } from '@/design-system/shadows';
import { markWelcomeCompleted } from '@/database/database';

export default function WelcomeScreen() {
  const onStart = () => {
    markWelcomeCompleted();
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.topBlob} />
      <View style={styles.topBlobSmall} />
      <View style={styles.bottomBlackWave} />
      <View style={styles.bottomGoldWave} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} bounces={false}>
        <View style={styles.header}>
          <BrandLogoMark size={104} style={styles.logo} />
          <BrandWordmark fontSize={46} showUnderline align="center" />
        </View>

        <Text style={styles.tagline}>Tous vos documents universitaires,{'\n'}au même endroit.</Text>

        <View style={styles.illustration} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <View style={styles.softGlow} />
          <View style={styles.goldRing} />

          <View style={styles.phoneShadowWrap}>
            <View style={styles.phoneOuter}>
              <View style={styles.phoneNotch} />
              <View style={styles.phoneInner}>
                <View style={styles.docCard}>
                  <View style={styles.docLineLg} />
                  <View style={styles.docLineMd} />
                  <View style={styles.docLineMd} />
                  <View style={styles.docLineSm} />
                  <View style={styles.docLineMd} />
                </View>
                <View style={[styles.corner, styles.cornerTL]} />
                <View style={[styles.corner, styles.cornerTR]} />
                <View style={[styles.corner, styles.cornerBL]} />
                <View style={[styles.corner, styles.cornerBR]} />
              </View>
              <View style={styles.phoneHome} />
            </View>
          </View>

          <View style={styles.leftActions}>
            <FeaturePill icon="camera-outline" label="Scanner" />
            <FeaturePill icon="share-outline" label="Importer" />
            <FeaturePill icon="folder-outline" label="Organiser" />
          </View>

          <View style={styles.rightFolderArea}>
            <View style={styles.folderPaper} />
            <View style={styles.folderBack} />
            <View style={styles.folderFront}>
              <View style={styles.folderPdfBadge}>
                <Text style={styles.folderPdfText}>PDF</Text>
              </View>
            </View>
          </View>

          <View style={styles.sparkleA} />
          <View style={styles.sparkleB} />
          <Ionicons name="sparkles" size={16} color={colors.gold} style={styles.sparkleIcon} />
        </View>

        <View style={styles.footer}>
          <PrimaryButton title="Commencer" onPress={onStart} />
          <View style={styles.offlineRow}>
            <Ionicons name="lock-closed" size={14} color={colors.textSecondary} />
            <Text style={styles.offlineText}>100 % hors ligne · Vos documents restent sur votre appareil</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function FeaturePill({ icon, label }: { icon: keyof typeof Ionicons.glyphMap; label: string }) {
  return (
    <View style={styles.pill}>
      <View style={styles.pillIconWrap}>
        <Ionicons name={icon} size={18} color={colors.gold} />
      </View>
      <Text style={styles.pillText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: 28,
    paddingTop: 24,
    paddingBottom: 28,
    alignItems: 'center',
    flexGrow: 1,
  },
  topBlob: {
    position: 'absolute',
    top: -44,
    left: -76,
    width: 300,
    height: 236,
    backgroundColor: '#F3DDAF',
    borderBottomRightRadius: 190,
    borderTopRightRadius: 130,
    borderBottomLeftRadius: 90,
    opacity: 0.78,
    transform: [{ rotate: '-10deg' }],
  },
  topBlobSmall: {
    position: 'absolute',
    top: 58,
    left: 170,
    width: 96,
    height: 72,
    backgroundColor: '#F7ECD2',
    borderRadius: 50,
    opacity: 0.95,
  },
  bottomBlackWave: {
    position: 'absolute',
    bottom: -34,
    left: -42,
    width: 250,
    height: 170,
    backgroundColor: colors.primary,
    borderTopRightRadius: 190,
    borderTopLeftRadius: 40,
    transform: [{ rotate: '8deg' }],
  },
  bottomGoldWave: {
    position: 'absolute',
    bottom: -24,
    right: -34,
    width: 340,
    height: 160,
    backgroundColor: '#E8C76A',
    borderTopLeftRadius: 190,
    borderTopRightRadius: 40,
    opacity: 0.96,
  },
  header: {
    alignItems: 'center',
    gap: 16,
    marginTop: 20,
  },
  logo: {
    ...shadows.card,
  },
  tagline: {
    marginTop: 26,
    fontSize: 21,
    lineHeight: 34,
    color: '#6F6F6F',
    textAlign: 'center',
    fontWeight: '400',
  },
  illustration: {
    marginTop: 24,
    width: '100%',
    maxWidth: 360,
    height: 344,
    alignItems: 'center',
    justifyContent: 'center',
  },
  softGlow: {
    position: 'absolute',
    width: 268,
    height: 228,
    borderRadius: 134,
    backgroundColor: '#F6EDD9',
    top: 42,
  },
  goldRing: {
    position: 'absolute',
    width: 330,
    height: 182,
    borderRadius: 165,
    borderWidth: 2,
    borderColor: '#E4C46A',
    transform: [{ rotate: '-18deg' }],
    top: 94,
    left: 0,
  },
  phoneShadowWrap: {
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
    transform: [{ rotate: '-7deg' }],
  },
  phoneOuter: {
    width: 164,
    height: 292,
    borderRadius: 34,
    backgroundColor: '#232931',
    padding: 10,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  phoneNotch: {
    width: 34,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#5A6270',
    marginTop: 2,
  },
  phoneInner: {
    width: '100%',
    flex: 1,
    marginVertical: 10,
    borderRadius: 22,
    backgroundColor: '#F5F4F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  phoneHome: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#5A6270',
    marginBottom: 2,
  },
  docCard: {
    width: 102,
    height: 136,
    borderRadius: 10,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: '#EFEDE9',
    paddingHorizontal: 14,
    paddingVertical: 18,
    gap: 9,
  },
  docLineLg: { width: 62, height: 6, borderRadius: 3, backgroundColor: '#D8D8D8' },
  docLineMd: { width: 74, height: 6, borderRadius: 3, backgroundColor: '#E2E2E2' },
  docLineSm: { width: 66, height: 6, borderRadius: 3, backgroundColor: '#E6E6E6' },
  corner: {
    position: 'absolute',
    width: 22,
    height: 22,
    borderColor: colors.gold,
  },
  cornerTL: { top: 42, left: 16, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 4 },
  cornerTR: { top: 42, right: 16, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 4 },
  cornerBL: { bottom: 42, left: 16, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 4 },
  cornerBR: { bottom: 42, right: 16, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 4 },
  leftActions: {
    position: 'absolute',
    left: 0,
    top: 96,
    gap: 16,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#EFEDEA',
    minWidth: 118,
    ...shadows.soft,
  },
  pillIconWrap: {
    width: 22,
    alignItems: 'center',
  },
  pillText: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  rightFolderArea: {
    position: 'absolute',
    right: 0,
    bottom: 58,
    width: 118,
    height: 96,
  },
  folderPaper: {
    position: 'absolute',
    top: 0,
    right: 10,
    width: 62,
    height: 72,
    borderRadius: 6,
    backgroundColor: '#F5F2EC',
    borderWidth: 1,
    borderColor: '#EAE7E1',
    transform: [{ rotate: '8deg' }],
  },
  folderBack: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 10,
    top: 18,
    backgroundColor: '#E6C978',
    borderTopLeftRadius: 8,
    borderTopRightRadius: 18,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
  },
  folderFront: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    top: 34,
    backgroundColor: '#DDBB56',
    borderTopLeftRadius: 6,
    borderTopRightRadius: 14,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  folderPdfBadge: {
    backgroundColor: '#D7AC3A',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  folderPdfText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '800',
  },
  sparkleA: {
    position: 'absolute',
    right: 42,
    top: 30,
    width: 14,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#EBCB73',
    transform: [{ rotate: '-25deg' }],
  },
  sparkleB: {
    position: 'absolute',
    right: 30,
    top: 46,
    width: 8,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#EBCB73',
    transform: [{ rotate: '-25deg' }],
  },
  sparkleIcon: {
    position: 'absolute',
    right: 20,
    bottom: 108,
    opacity: 0.9,
  },
  footer: {
    width: '100%',
    marginTop: 30,
    gap: spacing.lg,
  },
  offlineRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
  offlineText: {
    flexShrink: 1,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
