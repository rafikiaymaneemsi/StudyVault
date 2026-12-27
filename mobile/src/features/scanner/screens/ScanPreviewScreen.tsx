import React, { useState } from 'react';
import { Alert, Image, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as ImageManipulator from 'expo-image-manipulator';
import { Paths, File as FSFile } from 'expo-file-system';
import { colors } from '@/design-system/colors';
import { useScanSession } from '../hooks/useScanSessionStore';
import { scanSessionStore } from '../services/scanSessionStore';
import { ImageProcessingService } from '../services/ImageProcessingService';
import { DocumentEngineService } from '../services/DocumentEngineService';

export default function ScanPreviewScreen() {
  const { pages } = useScanSession();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [cropPageId, setCropPageId] = useState<string | null>(null);
  const [margins, setMargins] = useState({ top: '5', bottom: '5', left: '5', right: '5' });

  const rotate = async (id: string) => {
    const page = scanSessionStore.pages.find((p) => p.id === id);
    if (!page || busyId) return;
    setBusyId(id);
    try {
      const uri = await ImageProcessingService.rotate(page.uri);
      scanSessionStore.replacePage(id, { uri, rotation: ((page.rotation + 90) % 360) });
    } catch (e: any) {
      Alert.alert('Rotation impossible', e?.message ?? 'Erreur pendant la rotation.');
    } finally { setBusyId(null); }
  };

  const flip = async (id: string, horizontal: boolean) => {
    const page = scanSessionStore.pages.find((p) => p.id === id);
    if (!page || busyId) return;
    setBusyId(id);
    try {
      const uri = await ImageProcessingService.flip(page.uri, horizontal);
      scanSessionStore.replacePage(id, { uri });
    } catch (e: any) {
      Alert.alert('Action impossible', e?.message ?? 'Erreur pendant la transformation.');
    } finally { setBusyId(null); }
  };

  const detectAndCorrect = async (id: string) => {
    const page = scanSessionStore.pages.find((p) => p.id === id);
    if (!page || busyId) return;
    if (!DocumentEngineService.isAvailable()) {
      Alert.alert('Moteur natif indisponible', 'La détection automatique OpenCV nécessite un development build natif. Utilise le recadrage manuel.');
      return;
    }
    setBusyId(id);
    try {
      const detected = await DocumentEngineService.detectDocument(page.uri);
      if (!detected.found || !detected.corners) {
        Alert.alert('Aucun document détecté', detected.reason ?? 'Aucun quadrilatère fiable trouvé. Utilise le recadrage manuel.');
        return;
      }
      const out = new FSFile(Paths.cache, `scan_corrected_${Date.now()}.jpg`).uri;
      const result = await DocumentEngineService.correctPerspective(page.uri, detected.corners, out);
      scanSessionStore.replacePage(page.id, { uri: result.uri });
      Alert.alert('Document corrigé', `Perspective corrigée (confiance ${Math.round((detected.confidence ?? 0) * 100)}%).`);
    } catch (e:any) {
      Alert.alert('Correction impossible', e?.message ?? 'Erreur moteur natif.');
    } finally { setBusyId(null); }
  };

  const applyCrop = async () => {
    const page = scanSessionStore.pages.find((p) => p.id === cropPageId);
    if (!page) return;
    const top = Math.max(0, Math.min(40, Number(margins.top) || 0));
    const bottom = Math.max(0, Math.min(40, Number(margins.bottom) || 0));
    const left = Math.max(0, Math.min(40, Number(margins.left) || 0));
    const right = Math.max(0, Math.min(40, Number(margins.right) || 0));
    setBusyId(page.id);
    try {
      const base = await ImageManipulator.manipulateAsync(page.uri, [], { compress: 1, format: ImageManipulator.SaveFormat.JPEG });
      const cropPixels = {
        originX: Math.round((left / 100) * base.width),
        originY: Math.round((top / 100) * base.height),
        width: Math.round(base.width * (1 - (left + right) / 100)),
        height: Math.round(base.height * (1 - (top + bottom) / 100)),
      };
      if (cropPixels.width < 50 || cropPixels.height < 50) throw new Error('Recadrage trop important.');
      const uri = await ImageProcessingService.process(page.uri, { cropPixels });
      scanSessionStore.replacePage(page.id, { uri, width: cropPixels.width, height: cropPixels.height });
      setCropPageId(null);
    } catch (e: any) {
      Alert.alert('Recadrage impossible', e?.message ?? 'Erreur pendant le recadrage.');
    } finally { setBusyId(null); }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <Stack.Screen options={{ title: 'Aperçu des pages', headerShown: true }} />
      <ScrollView contentContainerStyle={styles.content}>
        {pages.length === 0 ? <Text style={styles.empty}>Aucune page. Retourne au scanner pour capturer ou importer.</Text> : null}
        {pages.map((p, index) => (
          <View key={p.id} style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.pageTitle}>Page {index + 1}</Text>
              <Text style={styles.pageSub}>{p.source === 'camera' ? 'Caméra' : 'Galerie'}</Text>
            </View>
            <Image source={{ uri: p.uri }} style={styles.image} resizeMode="contain" />
            <View style={styles.actions}>
              <Pressable style={styles.actionBtn} onPress={() => scanSessionStore.movePage(p.id, -1)}><Ionicons name="arrow-up" size={18} color={colors.primary} /><Text style={styles.actionText}>Monter</Text></Pressable>
              <Pressable style={styles.actionBtn} onPress={() => scanSessionStore.movePage(p.id, 1)}><Ionicons name="arrow-down" size={18} color={colors.primary} /><Text style={styles.actionText}>Descendre</Text></Pressable>
              <Pressable style={styles.actionBtn} onPress={() => rotate(p.id)} disabled={busyId === p.id}><Ionicons name="refresh-outline" size={18} color={colors.primary} /><Text style={styles.actionText}>{busyId === p.id ? '...' : 'Pivoter'}</Text></Pressable>
              <Pressable style={styles.actionBtn} onPress={() => flip(p.id, true)} disabled={busyId === p.id}><Ionicons name="swap-horizontal" size={18} color={colors.primary} /><Text style={styles.actionText}>Miroir H</Text></Pressable>
              <Pressable style={styles.actionBtn} onPress={() => flip(p.id, false)} disabled={busyId === p.id}><Ionicons name="swap-vertical" size={18} color={colors.primary} /><Text style={styles.actionText}>Miroir V</Text></Pressable>
              <Pressable style={styles.actionBtn} onPress={() => { setCropPageId(p.id); setMargins({ top: '5', bottom: '5', left: '5', right: '5' }); }}><Ionicons name="crop-outline" size={18} color={colors.primary} /><Text style={styles.actionText}>Recadrer</Text></Pressable>
              <Pressable style={styles.actionBtn} onPress={() => detectAndCorrect(p.id)} disabled={busyId === p.id}><Ionicons name="scan-outline" size={18} color={colors.primary} /><Text style={styles.actionText}>Auto-detect</Text></Pressable>
              <Pressable style={styles.actionBtn} onPress={() => scanSessionStore.resetPage(p.id)}><Ionicons name="arrow-undo-outline" size={18} color={colors.primary} /><Text style={styles.actionText}>Réinitialiser</Text></Pressable>
              <Pressable style={styles.actionBtn} onPress={() => scanSessionStore.removePage(p.id)}><Ionicons name="trash-outline" size={18} color="#D9534F" /><Text style={[styles.actionText, { color: '#D9534F' }]}>Supprimer</Text></Pressable>
            </View>
          </View>
        ))}
      </ScrollView>
      <View style={styles.footer}>
        <Pressable style={styles.secondaryBtn} onPress={() => router.back()}><Text style={styles.secondaryText}>Retour scanner</Text></Pressable>
        <Pressable style={[styles.primaryBtn, pages.length === 0 && { opacity: 0.5 }]} disabled={pages.length === 0} onPress={() => router.push('/scan-save')}><Text style={styles.primaryText}>Continuer</Text></Pressable>
      </View>

      <Modal visible={!!cropPageId} transparent animationType="fade" onRequestClose={() => setCropPageId(null)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Recadrage (rectangle)</Text>
            <Text style={styles.modalHint}>Marges en % (0-40). Recadrage rectangulaire réel.</Text>
            {(['top','bottom','left','right'] as const).map((k) => (
              <View key={k} style={styles.inputRow}>
                <Text style={styles.inputLabel}>{k === 'top' ? 'Haut' : k === 'bottom' ? 'Bas' : k === 'left' ? 'Gauche' : 'Droite'}</Text>
                <TextInput value={margins[k]} onChangeText={(v) => setMargins((m) => ({ ...m, [k]: v.replace(/[^0-9]/g, '') }))} keyboardType="number-pad" style={styles.input} />
              </View>
            ))}
            <View style={styles.modalActions}>
              <Pressable style={styles.secondaryBtn} onPress={() => setCropPageId(null)}><Text style={styles.secondaryText}>Annuler</Text></Pressable>
              <Pressable style={styles.primaryBtn} onPress={applyCrop}><Text style={styles.primaryText}>Appliquer</Text></Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, gap: 14, paddingBottom: 24 },
  empty: { color: '#777', textAlign: 'center', paddingVertical: 30 },
  card: { backgroundColor: '#F7F5F2', borderRadius: 18, padding: 12, borderWidth: 1, borderColor: '#ECEAE7', gap: 10 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  pageTitle: { fontSize: 16, fontWeight: '700', color: colors.primary },
  pageSub: { fontSize: 12, color: '#777' },
  image: { width: '100%', height: 320, borderRadius: 12, backgroundColor: '#EAE8E4' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 8, borderRadius: 10, backgroundColor: '#FFF' },
  actionText: { fontSize: 13, color: colors.primary, fontWeight: '500' },
  footer: { flexDirection: 'row', gap: 10, padding: 16, borderTopWidth: 1, borderTopColor: '#ECEAE7', backgroundColor: '#FFFDF9' },
  secondaryBtn: { flex: 1, minHeight: 48, borderRadius: 12, backgroundColor: '#F4F3F1', alignItems: 'center', justifyContent: 'center' },
  secondaryText: { fontSize: 15, fontWeight: '600', color: colors.primary },
  primaryBtn: { flex: 1, minHeight: 48, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  primaryText: { fontSize: 15, fontWeight: '600', color: '#FFF' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.25)', justifyContent: 'center', padding: 20 },
  modalCard: { backgroundColor: '#FFFDF9', borderRadius: 20, padding: 18, gap: 10 },
  modalTitle: { fontSize: 20, fontWeight: '700', color: colors.primary },
  modalHint: { fontSize: 13, lineHeight: 18, color: '#777' },
  inputRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  inputLabel: { fontSize: 14, color: colors.primary, width: 70 },
  input: { flex: 1, minHeight: 42, borderRadius: 10, backgroundColor: '#F4F3F1', paddingHorizontal: 12, color: colors.primary },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 6 },
});


