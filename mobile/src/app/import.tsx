import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/design-system/colors';

export default function ImportScreen() {
  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <Stack.Screen options={{ title: 'Importer un PDF', headerShown: true }} />
      <View style={styles.container}>
        <View style={styles.iconWrap}>
          <Ionicons name="document-attach-outline" size={34} color={colors.gold} />
        </View>
        <Text style={styles.title}>Importer un PDF</Text>
        <Text style={styles.text}>
          L’import depuis Fichiers (DocumentPicker + copie locale + enregistrement SQLite) sera branché dans une prochaine phase. Cette version ne simule pas d’import.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, padding: 24, alignItems: 'center', justifyContent: 'center', gap: 12 },
  iconWrap: { width: 72, height: 72, borderRadius: 20, backgroundColor: '#FFF6E3', alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  title: { fontSize: 24, lineHeight: 30, fontWeight: '700', color: colors.textPrimary, textAlign: 'center' },
  text: { fontSize: 15, lineHeight: 22, color: colors.textSecondary, textAlign: 'center', maxWidth: 320 },
});
