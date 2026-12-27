import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, router } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { colors } from '@/design-system/colors';
import { useScanSession } from '../hooks/useScanSessionStore';
import { scanSessionStore } from '../services/scanSessionStore';
import { PDFGenerationService } from '../services/PDFGenerationService';
import { ScanStorageService } from '../services/ScanStorageService';
import { DocumentRepository } from '@/database/repositories/DocumentRepository';
import { ModuleRepository } from '@/database/repositories/ModuleRepository';

function defaultName() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `Scan_${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}`;
}

export default function SaveScanScreen() {
  const { pages } = useScanSession();
  const [name, setName] = useState(defaultName());
  const [moduleId, setModuleId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const modules = useMemo(() => { try { return ModuleRepository.listAll(); } catch { return []; } }, []);

  const save = async (shareAfter: boolean) => {
    const trimmed = name.trim();
    if (!trimmed) { Alert.alert('Nom requis', 'Donne un nom au document.'); return; }
    if (pages.length === 0) { Alert.alert('Aucune page', 'Retourne au scanner pour ajouter des pages.'); return; }
    setSaving(true);
    try {
      const pdf = await PDFGenerationService.generateFromImages(pages.map((p) => p.uri));
      const tempId = `scan_${Date.now()}`;
      const stored = await ScanStorageService.persistPdf(pdf.uri, tempId);
      DocumentRepository.create({
        name: trimmed,
        originalName: `${trimmed}.pdf`,
        filePath: stored.uri,
        mimeType: 'application/pdf',
        fileSize: stored.size,
        pageCount: pdf.pageCount,
        sha256: stored.sha256,
        moduleId,
      });
      scanSessionStore.clear();
      if (shareAfter) {
        const available = await Sharing.isAvailableAsync();
        if (available) await Sharing.shareAsync(stored.uri, { mimeType: 'application/pdf', dialogTitle: trimmed });
      }
      Alert.alert('Document enregistré', 'Le PDF a été enregistré localement.', [{ text: 'OK', onPress: () => router.replace('/(tabs)') }]);
    } catch (e: any) {
      Alert.alert('Enregistrement impossible', e?.message ?? 'Une erreur est survenue.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <Stack.Screen options={{ title: 'Enregistrer le PDF', headerShown: true }} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.label}>Nom du document</Text>
        <TextInput value={name} onChangeText={setName} placeholder="TD_CPP_03" placeholderTextColor="#999" style={styles.input} />
        <Text style={styles.label}>Module de destination</Text>
        <Pressable style={[styles.modulePick, moduleId === null && styles.modulePickActive]} onPress={() => setModuleId(null)}>
          <Text style={styles.modulePickText}>Sans module</Text>
        </Pressable>
        {modules.map((m) => (
          <Pressable key={m.id} style={[styles.modulePick, moduleId === m.id && styles.modulePickActive]} onPress={() => setModuleId(m.id)}>
            <Text style={styles.modulePickText}>{m.name}</Text>
          </Pressable>
        ))}
        <Text style={styles.meta}>{pages.length} page(s) seront exportées en PDF.</Text>
      </ScrollView>
      <View style={styles.footer}>
        <Pressable style={styles.secondaryBtn} onPress={() => save(true)} disabled={saving}><Text style={styles.secondaryText}>Enregistrer + partager</Text></Pressable>
        <Pressable style={[styles.primaryBtn, saving && { opacity: 0.6 }]} onPress={() => save(false)} disabled={saving}>
          {saving ? <ActivityIndicator color="#FFF" /> : <Text style={styles.primaryText}>Enregistrer</Text>}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, gap: 10 },
  label: { fontSize: 13, fontWeight: '600', color: '#666', marginTop: 6 },
  input: { minHeight: 48, borderRadius: 14, backgroundColor: '#F4F3F1', paddingHorizontal: 14, fontSize: 15, color: colors.primary },
  modulePick: { minHeight: 46, borderRadius: 12, paddingHorizontal: 14, justifyContent: 'center', backgroundColor: '#F7F5F2', borderWidth: 1, borderColor: '#ECEAE7' },
  modulePickActive: { borderColor: colors.gold, backgroundColor: '#FFF8EA' },
  modulePickText: { fontSize: 14, color: colors.primary, fontWeight: '500' },
  meta: { fontSize: 13, color: '#777', marginTop: 8 },
  footer: { flexDirection: 'row', gap: 10, padding: 16, borderTopWidth: 1, borderTopColor: '#ECEAE7', backgroundColor: '#FFFDF9' },
  secondaryBtn: { flex: 1, minHeight: 48, borderRadius: 12, backgroundColor: '#F4F3F1', alignItems: 'center', justifyContent: 'center' },
  secondaryText: { fontSize: 14, fontWeight: '600', color: colors.primary, textAlign: 'center' },
  primaryBtn: { flex: 1, minHeight: 48, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  primaryText: { fontSize: 15, fontWeight: '600', color: '#FFF' },
});
