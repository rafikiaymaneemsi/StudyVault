import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { colors } from '@/design-system/colors';
import { spacing } from '@/design-system/spacing';

export default function ModuleDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Module</Text>
      <Text style={styles.text}>Détail du module (ID: {id})</Text>
      <Text style={styles.sub}>La gestion complète des modules sera disponible en phase suivante.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.xl, gap: spacing.md },
  title: { fontSize: 28, fontWeight: '700', color: colors.textPrimary },
  text: { fontSize: 16, color: colors.textPrimary },
  sub: { fontSize: 14, color: colors.textSecondary },
});
