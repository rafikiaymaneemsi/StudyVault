import React, { useMemo, useState } from 'react';
import { Alert, Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SearchBar } from '@/design-system/components/SearchBar';
import { colors } from '@/design-system/colors';
import { useDashboardData } from '../hooks/useDashboardData';
import { ScannerHeroCard } from '../components/ScannerHeroCard';
import { QuickActionCard } from '../components/QuickActionCard';
import { ContinueStudyingCard } from '../components/ContinueStudyingCard';
import { RecentDocumentsSection } from '../components/RecentDocumentsSection';
import { ModuleRepository } from '@/database/repositories/ModuleRepository';

const MODULE_COLORS = ['#DDEAF8', '#DFF1E5', '#E8E1F6', '#F6E8D6', '#FBE9D7'];
const MODULE_ICONS = ['albums', 'book', 'calculator', 'code-slash', 'flask', 'school'];

export function DashboardScreen() {
  const [query, setQuery] = useState('');
  const [showModuleModal, setShowModuleModal] = useState(false);
  const [moduleName, setModuleName] = useState('');
  const [moduleColor, setModuleColor] = useState(MODULE_COLORS[0]);
  const [moduleIcon, setModuleIcon] = useState(MODULE_ICONS[0]);
  const { recent, lastOpened, searchResults, isSearching, reload } = useDashboardData(query);

  const canCreateModule = moduleName.trim().length > 0;

  const filteredModules = useMemo(() => searchResults.modules, [searchResults.modules]);

  const createModule = () => {
    const name = moduleName.trim();
    if (!name) return;
    ModuleRepository.create({ name, color: moduleColor, icon: moduleIcon });
    setModuleName('');
    setModuleColor(MODULE_COLORS[0]);
    setModuleIcon(MODULE_ICONS[0]);
    setShowModuleModal(false);
    reload();
    Alert.alert('Module créé', `"${name}" a été ajouté.`);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} contentInsetAdjustmentBehavior="automatic">
          <View style={styles.greetingBlock}>
            <Text style={styles.greeting}>Bonjour 👋</Text>
            <Text style={styles.subtitle}>Prêt pour tes études ?</Text>
          </View>

          <SearchBar
            value={query}
            onChangeText={setQuery}
            onFilterPress={() => router.push('/(tabs)/search')}
          />

          {isSearching ? (
            <View style={styles.searchResults}>
              <Text style={styles.searchTitle}>Résultats</Text>
              {filteredModules.length > 0 ? (
                <View style={styles.resultGroup}>
                  <Text style={styles.resultGroupTitle}>Modules</Text>
                  {filteredModules.map((name) => (
                    <Pressable key={name} style={styles.resultRow} onPress={() => router.push('/(tabs)/modules')}>
                      <Ionicons name="albums-outline" size={18} color={colors.gold} />
                      <Text style={styles.resultText}>{name}</Text>
                    </Pressable>
                  ))}
                </View>
              ) : null}
              {searchResults.documents.length > 0 ? (
                <View style={styles.resultGroup}>
                  <Text style={styles.resultGroupTitle}>Documents</Text>
                  {searchResults.documents.map((doc) => (
                    <Pressable key={doc.id} style={styles.resultRow} onPress={() => router.push(`/document/${doc.id}`)}>
                      <Ionicons name="document-text-outline" size={18} color={colors.pdf} />
                      <Text style={styles.resultText} numberOfLines={1}>{doc.name}</Text>
                    </Pressable>
                  ))}
                </View>
              ) : null}
              {filteredModules.length === 0 && searchResults.documents.length === 0 ? (
                <Text style={styles.noResult}>Aucun résultat pour « {query.trim()} ».</Text>
              ) : null}
            </View>
          ) : (
            <>
              <ScannerHeroCard onPress={() => router.push('/scanner')} />

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Actions rapides</Text>
                <View style={styles.quickRow}>
                  <QuickActionCard
                    title="Importer PDF"
                    subtitle="Depuis Fichiers"
                    icon="document-attach-outline"
                    iconColor={colors.gold}
                    iconBg="#FFF6E3"
                    onPress={() => router.push('/import')}
                  />
                  <QuickActionCard
                    title="Nouveau module"
                    subtitle="Organiser tes cours"
                    icon="add-circle-outline"
                    iconColor={colors.primary}
                    iconBg="#F4F3F1"
                    onPress={() => setShowModuleModal(true)}
                  />
                </View>
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Reprendre</Text>
                <ContinueStudyingCard
                  document={lastOpened}
                  onPress={(id) => router.push(`/document/${id}`)}
                />
              </View>

              <RecentDocumentsSection
                documents={recent}
                onPressDocument={(id) => router.push(`/document/${id}`)}
                onPressSeeAll={() => router.push('/documents')}
              />
            </>
          )}
        </ScrollView>
      </View>

      <Modal visible={showModuleModal} transparent animationType="fade" onRequestClose={() => setShowModuleModal(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalBackdrop}>
          <Pressable style={styles.modalDismiss} onPress={Keyboard.dismiss} />
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Nouveau module</Text>
            <Text style={styles.modalLabel}>Nom du module</Text>
            <TextInput
              value={moduleName}
              onChangeText={setModuleName}
              placeholder="Ex: C++ POO"
              placeholderTextColor="#8A8A8A"
              style={styles.input}
            />
            <Text style={styles.modalLabel}>Couleur</Text>
            <View style={styles.colorRow}>
              {MODULE_COLORS.map((c) => (
                <Pressable key={c} onPress={() => setModuleColor(c)} style={[styles.colorDot, { backgroundColor: c }, moduleColor === c && styles.colorDotSelected]} />
              ))}
            </View>
            <Text style={styles.modalLabel}>Icône</Text>
            <View style={styles.iconRow}>
              {MODULE_ICONS.map((ic) => (
                <Pressable key={ic} onPress={() => setModuleIcon(ic)} style={[styles.iconPick, moduleIcon === ic && styles.iconPickSelected]}>
                  <Ionicons name={ic as any} size={18} color={moduleIcon === ic ? colors.gold : '#666'} />
                </Pressable>
              ))}
            </View>
            <View style={styles.modalActions}>
              <Pressable onPress={() => setShowModuleModal(false)} style={styles.modalBtnSecondary}><Text style={styles.modalBtnSecondaryText}>Annuler</Text></Pressable>
              <Pressable onPress={createModule} disabled={!canCreateModule} style={[styles.modalBtnPrimary, !canCreateModule && styles.modalBtnDisabled]}><Text style={styles.modalBtnPrimaryText}>Créer</Text></Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 24, gap: 18 },
  greetingBlock: { gap: 4 },
  greeting: { fontSize: 28, lineHeight: 34, fontWeight: '700', color: colors.textPrimary },
  subtitle: { fontSize: 15, lineHeight: 21, color: colors.textSecondary, fontWeight: '500' },
  section: { gap: 10 },
  sectionTitle: { fontSize: 19, lineHeight: 24, fontWeight: '700', color: colors.textPrimary },
  quickRow: { flexDirection: 'row', gap: 10 },
  searchResults: { gap: 12, paddingTop: 4 },
  searchTitle: { fontSize: 19, lineHeight: 24, fontWeight: '700', color: colors.textPrimary },
  resultGroup: { gap: 8 },
  resultGroupTitle: { fontSize: 13, lineHeight: 16, fontWeight: '600', color: colors.textSecondary },
  resultRow: {
    minHeight: 48,
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#EAE8E4',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  resultText: { flex: 1, fontSize: 15, color: colors.textPrimary },
  noResult: { fontSize: 14, color: colors.textSecondary, paddingVertical: 8 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.25)', justifyContent: 'center', padding: 20 },
  modalDismiss: { ...StyleSheet.absoluteFill },
  modalCard: { backgroundColor: '#FFFDF9', borderRadius: 22, padding: 20, gap: 10 },
  modalTitle: { fontSize: 22, lineHeight: 28, fontWeight: '700', color: colors.textPrimary, marginBottom: 4 },
  modalLabel: { fontSize: 13, fontWeight: '600', color: colors.textSecondary },
  input: { minHeight: 48, borderRadius: 14, backgroundColor: '#F4F3F1', paddingHorizontal: 14, fontSize: 15, color: colors.textPrimary },
  colorRow: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  colorDot: { width: 30, height: 30, borderRadius: 15, borderWidth: 2, borderColor: 'transparent' },
  colorDotSelected: { borderColor: colors.gold },
  iconRow: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  iconPick: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#F4F3F1', alignItems: 'center', justifyContent: 'center' },
  iconPickSelected: { backgroundColor: '#FFF6E3', borderWidth: 1, borderColor: colors.gold },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 8 },
  modalBtnSecondary: { paddingHorizontal: 16, paddingVertical: 12, borderRadius: 12 },
  modalBtnSecondaryText: { fontSize: 15, fontWeight: '600', color: colors.textSecondary },
  modalBtnPrimary: { paddingHorizontal: 18, paddingVertical: 12, borderRadius: 12, backgroundColor: colors.primary },
  modalBtnPrimaryText: { fontSize: 15, fontWeight: '600', color: '#FFF' },
  modalBtnDisabled: { opacity: 0.45 },
});





