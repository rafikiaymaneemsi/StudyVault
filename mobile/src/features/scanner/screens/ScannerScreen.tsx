import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Camera, CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { colors } from '@/design-system/colors';
import { useScanSession } from '../hooks/useScanSessionStore';
import { scanSessionStore } from '../services/scanSessionStore';

const MODES = [
  { key: 'photo', label: 'Photo' },
  { key: 'multi', label: 'Multi-pages' },
  { key: 'gallery', label: 'Galerie' },
] as const;

export default function ScannerScreen() {
  const cameraRef = useRef<CameraView | null>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<'back' | 'front'>('back');
  const [flash, setFlash] = useState<'off' | 'on'>('off');
  const [capturing, setCapturing] = useState(false);
  const [nativeBusy, setNativeBusy] = useState(false);
  const nativeAvailable = (Camera as any)?.isDocumentScannerAvailable === true;
  // Do not require react-native-document-scanner-plugin at render time: it calls TurboModuleRegistry.getEnforcing on import and crashes in Expo Go / missing native binary.
  const pluginAvailable = false;
  const { mode, pages } = useScanSession();
  const autoLaunchedRef = useRef(false);

  const onBack = () => {
    if (pages.length > 0) {
      Alert.alert('Quitter le scan ?', 'Les pages non enregistrées seront perdues.', [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Quitter', style: 'destructive', onPress: () => { scanSessionStore.clear(); router.back(); } },
      ]);
      return;
    }
    router.back();
  };

  const ensureCameraPermission = async () => {
    if (permission?.granted) return true;
    const res = await requestPermission();
    return !!res?.granted;
  };

  const takePicture = async () => {
    if (capturing) return;
    if (!(await ensureCameraPermission())) return;
    if (mode === 'photo' && pages.length >= 1) {
      Alert.alert('Mode Photo', 'Une page est déjà capturée. Passe en Multi-pages ou supprime la page dans l’aperçu.');
      return;
    }
    setCapturing(true);
    try {
      const cam: any = cameraRef.current;
      if (!cam?.takePictureAsync) throw new Error('Caméra indisponible sur cet appareil.');
      const photo = await cam.takePictureAsync({ quality: 0.9, skipProcessing: Platform.OS === 'android' });
      if (!photo?.uri) throw new Error('La capture a échoué.');
      scanSessionStore.addPages([{ uri: photo.uri, width: photo.width, height: photo.height }], 'camera', mode === 'photo');
      if (mode === 'photo') router.push('/scan-preview');
    } catch (e: any) {
      Alert.alert('Capture impossible', e?.message ?? 'Une erreur est survenue pendant la capture.');
    } finally {
      setCapturing(false);
    }
  };

  const openNativeScanner = async () => {
    if (nativeBusy) return;
    setNativeBusy(true);
    try {
      const result = await (Camera as any).scanDocumentAsync?.({});
      if (!result || result.canceled) return;
      const assets = (result.pages ?? []).map((uri: string) => ({ uri }));
      if (assets.length === 0) {
        Alert.alert('Aucune page', 'Le scanner natif n\'a retourné aucune page.');
        return;
      }
      scanSessionStore.addPages(assets, 'camera', mode === 'photo');
      router.push('/scan-preview');
    } catch (e: any) {
      Alert.alert('Scanner natif indisponible', e?.message ?? 'Impossible d\'ouvrir le scanner natif sur cet appareil.');
    } finally {
      setNativeBusy(false);
    }
  };

  useEffect(() => {
    if (autoLaunchedRef.current || pages.length > 0) return;
    if (nativeAvailable) { autoLaunchedRef.current = true; void openNativeScanner(); }
  }, [nativeAvailable, pages.length]);

  const pickFromGallery = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission requise', "L'accès à la galerie est nécessaire pour importer des images.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: mode !== 'photo',
      quality: 0.9,
      orderedSelection: true,
    });
    if (result.canceled) return;
    const assets = result.assets ?? [];
    if (mode === 'photo') {
      const first = assets[0];
      if (first) {
        scanSessionStore.addPages([{ uri: first.uri, width: first.width, height: first.height }], 'gallery', true);
        router.push('/scan-preview');
      }
      return;
    }
    scanSessionStore.addPages(assets.map((a) => ({ uri: a.uri, width: a.width, height: a.height })), 'gallery');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} bounces={false}>
        <View style={styles.topRow}>
          <Pressable style={styles.circleBtn} onPress={onBack} accessibilityLabel="Retour">
            <Ionicons name="chevron-back" size={22} color={colors.primary} />
          </Pressable>
          <Pressable style={styles.circleBtn} onPress={() => setFlash((f) => (f === 'on' ? 'off' : 'on'))} accessibilityLabel="Flash">
            <Ionicons name={flash === 'on' ? 'flash' : 'flash-outline'} size={20} color={flash === 'on' ? colors.gold : colors.primary} />
          </Pressable>
        </View>

        <View style={styles.headerBlock}>
          <Text style={styles.title}>Scanner un document</Text>
          <Text style={styles.subtitle}>Capturez vos documents et convertissez-les en PDF en quelques secondes.</Text>
        </View>

        <View style={styles.cameraCard}>
          {permission?.granted ? (
            <CameraView ref={cameraRef} style={styles.camera} facing={facing} flash={flash} enableTorch={flash === 'on'} />
          ) : (
            <View style={styles.permissionWrap}>
              <Ionicons name="camera-outline" size={34} color={colors.gold} />
              <Text style={styles.permissionTitle}>Accès caméra requis</Text>
              <Text style={styles.permissionText}>Autorise la caméra pour scanner tes documents. La galerie reste disponible.</Text>
              <Pressable style={styles.permissionBtn} onPress={ensureCameraPermission}>
                <Text style={styles.permissionBtnText}>Autoriser la caméra</Text>
              </Pressable>
            </View>
          )}
          <View style={styles.overlay} pointerEvents="none">
            <View style={[styles.corner, styles.tl]} />
            <View style={[styles.corner, styles.tr]} />
            <View style={[styles.corner, styles.bl]} />
            <View style={[styles.corner, styles.br]} />
            <View style={styles.guidePill}><Text style={styles.guideText}>Positionnez le document dans le cadre</Text></View>
          </View>
        </View>

        <View style={styles.modeRow}>
          {MODES.map((m) => {
            const active = mode === m.key;
            return (
              <Pressable key={m.key} style={styles.modeBtn} onPress={() => scanSessionStore.setMode(m.key)}>
                <Text style={[styles.modeText, active && styles.modeTextActive]}>{m.label}</Text>
                <View style={[styles.modeLine, active && styles.modeLineActive]} />
              </Pressable>
            );
          })}
        </View>

        <View style={styles.controlsRow}>
          <Pressable style={styles.sideControl} onPress={() => setFacing((f) => (f === 'back' ? 'front' : 'back'))} accessibilityLabel="Changer caméra">
            <Ionicons name="camera-reverse-outline" size={24} color={colors.primary} />
          </Pressable>
          <Pressable style={[styles.shutterOuter, capturing && { opacity: 0.6 }]} onPress={takePicture} accessibilityLabel="Prendre une photo">
            <View style={styles.shutterInner}>
              {capturing ? <ActivityIndicator color="#FFF" /> : <Ionicons name="camera" size={24} color="#FFF" />}
            </View>
          </Pressable>
          <Pressable style={styles.sideControl} onPress={pickFromGallery} accessibilityLabel="Galerie">
            <Ionicons name="image-outline" size={24} color={colors.primary} />
          </Pressable>
        </View>

        <View style={styles.tipRow}>
          <Ionicons name="bulb-outline" size={16} color={colors.gold} />
          <Text style={styles.tipText}>Conseil : Assurez-vous d'avoir un bon éclairage pour une meilleure qualité.</Text>
        </View>

        <View style={styles.sessionBar}>
          <View style={styles.sessionTop}>
            <Text style={styles.sessionText}>{pages.length} page{pages.length > 1 ? 's' : ''}</Text>
            {nativeAvailable ? <Text style={styles.nativeHint}>Scanner natif disponible</Text> : <Text style={styles.nativeHint}>Mode caméra manuel</Text>}
          </View>
          <View style={styles.sessionActions}>
            {nativeAvailable ? (
              <Pressable style={[styles.sessionBtn, styles.sessionBtnPrimary]} onPress={openNativeScanner} disabled={nativeBusy}><Text style={styles.sessionBtnPrimaryText}>{nativeBusy ? '...' : 'Scan natif'}</Text></Pressable>
            ) : null}
            <Pressable style={styles.sessionBtn} onPress={() => router.push('/scan-preview')} disabled={pages.length === 0}><Text style={[styles.sessionBtnText, pages.length === 0 && styles.disabledText]}>Aperçu / Éditer</Text></Pressable>
            <Pressable style={[styles.sessionBtn, !nativeAvailable && styles.sessionBtnPrimary]} onPress={() => router.push('/scan-save')} disabled={pages.length === 0}><Text style={[!nativeAvailable ? styles.sessionBtnPrimaryText : styles.sessionBtnText, pages.length === 0 && styles.disabledText]}>Créer PDF</Text></Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFFDF9' },
  content: { paddingHorizontal: 20, paddingBottom: 24, gap: 14 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 },
  circleBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#FFF6EA', alignItems: 'center', justifyContent: 'center' },
  headerBlock: { gap: 6, marginTop: 4 },
  title: { fontSize: 30, lineHeight: 36, fontWeight: '700', color: colors.primary },
  subtitle: { fontSize: 15, lineHeight: 22, color: '#777' },
  cameraCard: { height: 360, borderRadius: 24, overflow: 'hidden', backgroundColor: '#1C1C1C', position: 'relative' },
  camera: { flex: 1 },
  permissionWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 10 },
  permissionTitle: { color: '#FFF', fontSize: 18, fontWeight: '700' },
  permissionText: { color: '#D0D0D0', fontSize: 14, lineHeight: 20, textAlign: 'center' },
  permissionBtn: { marginTop: 8, backgroundColor: colors.gold, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12 },
  permissionBtnText: { color: '#171717', fontWeight: '700' },
  overlay: { ...StyleSheet.absoluteFill },
  corner: { position: 'absolute', width: 34, height: 34, borderColor: colors.gold },
  tl: { top: 28, left: 28, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 8 },
  tr: { top: 28, right: 28, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 8 },
  bl: { bottom: 52, left: 28, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 8 },
  br: { bottom: 52, right: 28, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 8 },
  guidePill: { position: 'absolute', bottom: 14, alignSelf: 'center', backgroundColor: 'rgba(0,0,0,0.45)', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 16 },
  guideText: { color: '#FFF', fontSize: 12, fontWeight: '500' },
  modeRow: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'flex-end', marginTop: 4 },
  modeBtn: { alignItems: 'center', gap: 8, minWidth: 80 },
  modeText: { fontSize: 14, color: '#777', fontWeight: '500' },
  modeTextActive: { color: colors.primary, fontWeight: '700' },
  modeLine: { width: 54, height: 3, borderRadius: 2, backgroundColor: 'transparent' },
  modeLineActive: { backgroundColor: colors.gold },
  controlsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 28, marginTop: 6 },
  sideControl: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  shutterOuter: { width: 84, height: 84, borderRadius: 42, borderWidth: 4, borderColor: colors.gold, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFDF9' },
  shutterInner: { width: 64, height: 64, borderRadius: 32, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  tipRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 6 },
  tipText: { flex: 1, fontSize: 12, lineHeight: 17, color: '#777' },
  sessionBar: { backgroundColor: '#F7F5F2', borderRadius: 16, padding: 14, gap: 10, borderWidth: 1, borderColor: '#ECEAE7' },
  sessionTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sessionText: { fontSize: 14, fontWeight: '600', color: colors.primary },
  nativeHint: { fontSize: 12, color: '#777' },
  sessionActions: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  sessionBtn: { paddingHorizontal: 12, paddingVertical: 10, borderRadius: 10, backgroundColor: '#FFF', borderWidth: 1, borderColor: '#E5E2DD' },
  sessionBtnText: { fontSize: 13, fontWeight: '600', color: colors.primary },
  sessionBtnPrimary: { backgroundColor: colors.primary, borderColor: colors.primary },
  sessionBtnPrimaryText: { fontSize: 13, fontWeight: '600', color: '#FFF' },
  disabledText: { opacity: 0.4 },
});











