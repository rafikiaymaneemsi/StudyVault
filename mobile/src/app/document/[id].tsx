import React, { useCallback, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/design-system/colors';
import { DocumentRepository } from '@/database/repositories/DocumentRepository';

export default function DocumentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [doc, setDoc] = useState<ReturnType<typeof DocumentRepository.getById>>(null);
  const [name, setName] = useState('');

  const load = useCallback(() => {
    if (typeof id !== 'string') return;
    const d = DocumentRepository.getById(id);
    setDoc(d);
    setName(d?.name ?? '');
    if (d) try { DocumentRepository.markOpened(id); } catch { /* noop */ }
  }, [id]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const onShare = async () => {
    if (!doc?.filePath) return;
    const available = await Sharing.isAvailableAsync();
    if (!available) { Alert.alert('Partage indisponible', 'Le partage n’est pas disponible sur cet appareil.'); return; }
    await Sharing.shareAsync(doc.filePath, { mimeType: 'application/pdf', dialogTitle: doc.name });
  };

  const onRename = () => {
    if (!doc || !name.trim()) return;
    DocumentRepository.rename(doc.id, name.trim());
    load();
  };

  const onDelete = () => {
    if (!doc) return;
    Alert.alert('Supprimer le document', `Supprimer "${doc.name}" ?`, [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: () => { DocumentRepository.softDelete(doc.id); router.back(); } },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <Stack.Screen options={{ title: 'Document', headerShown: true }} />
      <View style={styles.container}>
        {!doc ? <Text style={styles.empty}>Document introuvable.</Text> : (
          <>
            <View style={styles.iconWrap}><Ionicons name="document-text" size={30} color={colors.gold} /></View>
            <Text style={styles.label}>Nom</Text>
            <TextInput value={name} onChangeText={setName} style={styles.input} />
            <Text style={styles.meta}>{doc.moduleName ?? 'Sans module'} · {doc.pageCount} page(s)</Text>
            <View style={styles.actions}>
              <Pressable style={styles.btn} onPress={onRename}><Text style={styles.btnText}>Renommer</Text></Pressable>
              <Pressable style={styles.btn} onPress={onShare}><Text style={styles.btnText}>Partager</Text></Pressable>
              <Pressable style={[styles.btn, styles.danger]} onPress={onDelete}><Text style={[styles.btnText, styles.dangerText]}>Supprimer</Text></Pressable>
            </View>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, padding: 20, gap: 12 },
  empty: { color: '#777', fontSize: 15 },
  iconWrap: { width: 64, height: 64, borderRadius: 18, backgroundColor: '#FFF6E3', alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 13, fontWeight: '600', color: '#666' },
  input: { minHeight: 48, borderRadius: 14, backgroundColor: '#F4F3F1', paddingHorizontal: 14, fontSize: 15, color: colors.primary },
  meta: { fontSize: 14, color: '#777' },
  actions: { gap: 10, marginTop: 8 },
  btn: { minHeight: 48, borderRadius: 12, backgroundColor: '#F4F3F1', alignItems: 'center', justifyContent: 'center' },
  btnText: { fontSize: 15, fontWeight: '600', color: colors.primary },
  danger: { backgroundColor: '#FCECEC' },
  dangerText: { color: '#D9534F' },
});
