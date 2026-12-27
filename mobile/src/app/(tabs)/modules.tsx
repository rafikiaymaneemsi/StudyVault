import React, { useCallback, useMemo, useState } from 'react';
import { Alert, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/design-system/colors';
import { SearchBar } from '@/design-system/components/SearchBar';
import { ModuleRepository, type ModuleWithCount } from '@/database/repositories/ModuleRepository';

const MODULE_COLORS = ['#DDEAF8', '#DFF1E5', '#E8E1F6', '#F6E8D6', '#FBE9D7', '#F3EBDD'];
const MODULE_ICONS = ['code-slash', 'wifi', 'server', 'calculator', 'desktop-outline', 'planet-outline', 'book-outline', 'flask-outline'];

type SortMode = 'name' | 'count' | 'created' | 'updated';

function tint(hex: string, alpha: number) {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const n = parseInt(full, 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return `rgba(${r},${g},${b},${alpha})`;
}

export default function ModulesScreen() {
  const [query, setQuery] = useState('');
  const [modules, setModules] = useState<ModuleWithCount[]>([]);
  const [sortMode, setSortMode] = useState<SortMode>('updated');
  const [showSort, setShowSort] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [color, setColor] = useState(MODULE_COLORS[0]);
  const [icon, setIcon] = useState(MODULE_ICONS[0]);

  const load = useCallback(() => {
    setModules(ModuleRepository.listRootWithCounts());
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = q ? modules.filter((m) => m.name.toLowerCase().includes(q)) : [...modules];
    list.sort((a, b) => {
      if (sortMode === 'name') return a.name.localeCompare(b.name, 'fr');
      if (sortMode === 'count') return b.documentCount - a.documentCount || a.name.localeCompare(b.name, 'fr');
      if (sortMode === 'created') return b.createdAt.localeCompare(a.createdAt);
      return b.updatedAt.localeCompare(a.updatedAt);
    });
    return list;
  }, [modules, query, sortMode]);

  const resetModal = () => {
    setName('');
    setColor(MODULE_COLORS[0]);
    setIcon(MODULE_ICONS[0]);
    setShowModal(false);
  };

  const createModule = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const duplicate = modules.some((m) => m.name.trim().toLowerCase() === trimmed.toLowerCase());
    if (duplicate) {
      Alert.alert('Nom déjà utilisé', 'Un module avec ce nom existe déjà.');
      return;
    }
    ModuleRepository.create({ name: trimmed, color, icon });
    resetModal();
    load();
  };

  const onModuleLongPress = (m: ModuleWithCount) => {
    Alert.alert(m.name, 'Choisir une action', [
      { text: 'Ouvrir', onPress: () => router.push(`/module/${m.id}`) },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () => {
          Alert.alert('Supprimer le module', `Supprimer "${m.name}" ? Les documents ne seront pas supprimés de l’appareil.`, [
            { text: 'Annuler', style: 'cancel' },
            { text: 'Supprimer', style: 'destructive', onPress: () => { ModuleRepository.remove(m.id); load(); } },
          ]);
        },
      },
      { text: 'Annuler', style: 'cancel' },
    ]);
  };

  const sortLabel: Record<SortMode, string> = {
    name: 'Nom',
    count: 'Nombre de documents',
    created: 'Date de création',
    updated: 'Récemment modifiés',
  };

  let GlassViewComp: any = null;
  let glassAvailable = false;
  if (Platform.OS === 'ios') {
    try {
      const glass = require('expo-glass-effect');
      if (glass?.isLiquidGlassAvailable?.()) {
        GlassViewComp = glass.GlassView;
        glassAvailable = true;
      }
    } catch {
      glassAvailable = false;
    }
  }

  const fabInner = (
    <View style={styles.fabInner}>
      <Text style={styles.hintText} numberOfLines={1}>Crée un module</Text>
      <View style={styles.plusWrap}>
        <Ionicons name="add" size={28} color={colors.primary} />
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} contentInsetAdjustmentBehavior="automatic">
        <View style={styles.headerBlock}>
          <Text style={styles.title}>Mes modules</Text>
          <Text style={styles.subtitle}>Organisez vos cours et accédez à vos ressources</Text>
        </View>

        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder="Rechercher un module..."
          onFilterPress={() => setShowSort((v) => !v)}
        />

        {showSort ? (
          <View style={styles.sortCard}>
            {(Object.keys(sortLabel) as SortMode[]).map((mode) => (
              <Pressable key={mode} style={styles.sortRow} onPress={() => { setSortMode(mode); setShowSort(false); }}>
                <Text style={[styles.sortText, sortMode === mode && styles.sortTextActive]}>{sortLabel[mode]}</Text>
                {sortMode === mode ? <Ionicons name="checkmark" size={18} color={colors.gold} /> : null}
              </Pressable>
            ))}
          </View>
        ) : null}

        {filtered.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}><Ionicons name="albums-outline" size={26} color={colors.gold} /></View>
            <Text style={styles.emptyTitle}>{query.trim() ? 'Aucun module trouvé' : 'Aucun module pour le moment'}</Text>
            <Text style={styles.emptyText}>
              {query.trim() ? 'Essaie un autre nom ou efface la recherche.' : 'Crée ton premier module pour organiser tes cours et tes documents.'}
            </Text>
            {query.trim() ? (
              <Pressable style={styles.emptyBtn} onPress={() => setQuery('')}><Text style={styles.emptyBtnText}>Effacer la recherche</Text></Pressable>
            ) : (
              <Pressable style={styles.emptyBtn} onPress={() => setShowModal(true)}><Text style={styles.emptyBtnText}>Créer un module</Text></Pressable>
            )}
          </View>
        ) : (
          <View style={styles.grid}>
            {filtered.map((m) => {
              const bg = tint(m.color || '#DDEAF8', 0.35);
              const corner = tint(m.color || '#DDEAF8', 0.55);
              return (
                <Pressable
                  key={m.id}
                  style={({ pressed }) => [styles.moduleCard, { backgroundColor: bg }, pressed && styles.pressed]}
                  onPress={() => router.push(`/module/${m.id}`)}
                  onLongPress={() => onModuleLongPress(m)}
                  accessibilityRole="button"
                  accessibilityLabel={`Ouvrir ${m.name}`}
                >
                  <View style={[styles.cornerAccent, { backgroundColor: corner }]} />
                  <Ionicons name={(m.icon as any) || 'folder-outline'} size={28} color={colors.textPrimary} />
                  <View style={styles.moduleBottom}>
                    <View style={styles.moduleTextWrap}>
                      <Text style={styles.moduleName} numberOfLines={2}>{m.name}</Text>
                      <View style={styles.countRow}>
                        <Ionicons name="document-text-outline" size={13} color={colors.textSecondary} />
                        <Text style={styles.moduleCount}>{m.documentCount} document{m.documentCount > 1 ? 's' : ''}</Text>
                      </View>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color="#8A8A8A" />
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>

      <View style={styles.fabWrap} pointerEvents="box-none">
        <Pressable onPress={() => setShowModal(true)} accessibilityRole="button" accessibilityLabel="Créer un module" style={({ pressed }) => [pressed && styles.pressed]}>
          {glassAvailable && GlassViewComp ? (
            <GlassViewComp style={styles.fabGlass} glassEffectStyle="regular" colorScheme="light" isInteractive>
              {fabInner}
            </GlassViewComp>
          ) : (
            <View style={[styles.fabGlass, styles.fabFallback, Platform.OS === 'web' ? styles.fabWebBlur : null]}>{fabInner}</View>
          )}
        </Pressable>
      </View>

      <Modal visible={showModal} transparent animationType="fade" onRequestClose={resetModal}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Nouveau module</Text>
            <Text style={styles.modalLabel}>Nom du module</Text>
            <TextInput value={name} onChangeText={setName} placeholder="Ex: C++ POO" placeholderTextColor="#8A8A8A" style={styles.input} />
            <Text style={styles.modalLabel}>Icône</Text>
            <View style={styles.iconRow}>
              {MODULE_ICONS.map((ic) => (
                <Pressable key={ic} onPress={() => setIcon(ic)} style={[styles.iconPick, icon === ic && styles.iconPickSelected]}>
                  <Ionicons name={ic as any} size={18} color={icon === ic ? colors.gold : '#666'} />
                </Pressable>
              ))}
            </View>
            <Text style={styles.modalLabel}>Couleur</Text>
            <View style={styles.colorRow}>
              {MODULE_COLORS.map((c) => (
                <Pressable key={c} onPress={() => setColor(c)} style={[styles.colorDot, { backgroundColor: c }, color === c && styles.colorDotSelected]} />
              ))}
            </View>
            <View style={styles.modalActions}>
              <Pressable onPress={resetModal} style={styles.modalBtnSecondary}><Text style={styles.modalBtnSecondaryText}>Annuler</Text></Pressable>
              <Pressable onPress={createModule} disabled={!name.trim()} style={[styles.modalBtnPrimary, !name.trim() && styles.modalBtnDisabled]}><Text style={styles.modalBtnPrimaryText}>Créer</Text></Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 28, gap: 16 },
  headerBlock: { gap: 6 },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 },
  titleIconWrap: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  titleTextWrap: { flex: 1, gap: 2 },
  title: { fontSize: 32, lineHeight: 38, fontWeight: '700', color: colors.textPrimary },
  subtitle: { fontSize: 14, lineHeight: 20, color: colors.textSecondary },
  sortCard: { backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: '#EAE8E4', paddingVertical: 6 },
  sortRow: { minHeight: 44, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sortText: { fontSize: 14, color: colors.textPrimary },
  sortTextActive: { color: colors.gold, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  moduleCard: { width: '48%', flexGrow: 1, minHeight: 118, borderRadius: 20, borderWidth: 1, borderColor: '#ECEAE7', padding: 14, justifyContent: 'space-between', overflow: 'hidden' },
  cornerAccent: { position: 'absolute', top: -10, right: -10, width: 72, height: 72, borderRadius: 36 },
  moduleBottom: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 8 },
  moduleTextWrap: { flex: 1, gap: 4 },
  moduleName: { fontSize: 16, lineHeight: 21, fontWeight: '700', color: colors.textPrimary },
  countRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  moduleCount: { fontSize: 13, lineHeight: 17, color: colors.textSecondary },
  emptyCard: { backgroundColor: '#FCFBF8', borderRadius: 20, borderWidth: 1, borderColor: '#EAE8E4', padding: 24, alignItems: 'center', gap: 8 },
  emptyIcon: { width: 56, height: 56, borderRadius: 16, backgroundColor: '#FFF6E3', alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: colors.textPrimary, textAlign: 'center' },
  emptyText: { fontSize: 14, lineHeight: 20, color: colors.textSecondary, textAlign: 'center' },
  emptyBtn: { marginTop: 8, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12, backgroundColor: colors.primary },
  emptyBtnText: { color: '#FFF', fontSize: 14, fontWeight: '600' },
  fabWrap: { position: 'absolute', right: 20, bottom: 100, alignItems: 'flex-end' },
  fabGlass: { minWidth: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  fabFallback: { backgroundColor: 'rgba(255,255,255,0.92)', borderWidth: 1, borderColor: 'rgba(230,228,224,0.95)', shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, elevation: 8 },
  fabWebBlur: { backdropFilter: 'blur(18px) saturate(140%)', WebkitBackdropFilter: 'blur(18px) saturate(140%)', backgroundColor: 'rgba(255,255,255,0.78)' } as any,
  fabInner: { height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', paddingLeft: 16, paddingRight: 14 },
  hintText: { fontSize: 14, fontWeight: '600', color: colors.textPrimary, marginRight: 6 },
  plusWrap: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.97 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.25)', justifyContent: 'center', padding: 20 },
  modalCard: { backgroundColor: '#FFFDF9', borderRadius: 22, padding: 20, gap: 10 },
  modalTitle: { fontSize: 22, lineHeight: 28, fontWeight: '700', color: colors.textPrimary, marginBottom: 4 },
  modalLabel: { fontSize: 13, fontWeight: '600', color: colors.textSecondary },
  input: { minHeight: 48, borderRadius: 14, backgroundColor: '#F4F3F1', paddingHorizontal: 14, fontSize: 15, color: colors.textPrimary },
  iconRow: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  iconPick: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#F4F3F1', alignItems: 'center', justifyContent: 'center' },
  iconPickSelected: { backgroundColor: '#FFF6E3', borderWidth: 1, borderColor: colors.gold },
  colorRow: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  colorDot: { width: 30, height: 30, borderRadius: 15, borderWidth: 2, borderColor: 'transparent' },
  colorDotSelected: { borderColor: colors.gold },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 8 },
  modalBtnSecondary: { paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12 },
  modalBtnSecondaryText: { fontSize: 15, fontWeight: '600', color: colors.textSecondary },
  modalBtnPrimary: { paddingHorizontal: 18, paddingVertical: 12, borderRadius: 12, backgroundColor: colors.primary },
  modalBtnPrimaryText: { fontSize: 15, fontWeight: '600', color: '#FFF' },
  modalBtnDisabled: { opacity: 0.45 },
});
