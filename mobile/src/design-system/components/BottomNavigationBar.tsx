import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../colors';

type TabRoute = { key: string; name: string; params?: object };

const ICONS: Record<string, { active: keyof typeof Ionicons.glyphMap; inactive: keyof typeof Ionicons.glyphMap }> = {
  index: { active: 'home', inactive: 'home-outline' },
  modules: { active: 'albums', inactive: 'albums-outline' },
  search: { active: 'search', inactive: 'search-outline' },
  favorites: { active: 'bookmark', inactive: 'bookmark-outline' },
  settings: { active: 'options', inactive: 'options-outline' },
};

const LABELS: Record<string, string> = {
  index: 'Accueil',
  modules: 'Modules',
  search: 'Recherche',
  favorites: 'Favoris',
  settings: 'Paramètres',
};

export function BottomNavigationBar(props: any) {
  const { state, descriptors, navigation } = props;
  const insets = useSafeAreaInsets();
  const bottom = Math.max(insets.bottom, 8);

  let GlassViewComp: any = null;
  let glassAvailable = false;
  if (Platform.OS === 'ios') {
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const glass = require('expo-glass-effect');
      if (glass?.isLiquidGlassAvailable?.()) {
        GlassViewComp = glass.GlassView;
        glassAvailable = true;
      }
    } catch {
      glassAvailable = false;
    }
  }

  const content = (
    <View style={styles.row}>
      {state.routes.map((route: TabRoute, index: number) => {
        const isFocused = state.index === index;
        const label = LABELS[route.name] ?? descriptors[route.key]?.options?.title ?? route.name;
        const icon = ICONS[route.name] ?? { active: 'ellipse', inactive: 'ellipse-outline' };
        const iconName = isFocused ? icon.active : icon.inactive;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <Pressable
            key={route.key}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={label}
            onPress={onPress}
            style={styles.tab}
            hitSlop={6}
          >
            <Ionicons name={iconName} size={22} color={isFocused ? colors.gold : '#6F6F6F'} />
            <Text style={[styles.label, isFocused && styles.labelActive]} numberOfLines={1}>
              {label}
            </Text>
            <View style={[styles.indicator, isFocused && styles.indicatorActive]} />
          </Pressable>
        );
      })}
    </View>
  );

  return (
    <View style={[styles.outer, { paddingBottom: bottom }]} pointerEvents="box-none">
      {glassAvailable && GlassViewComp ? (
        <GlassViewComp style={styles.glass} glassEffectStyle="regular" colorScheme="light">
          {content}
        </GlassViewComp>
      ) : (
        <View style={[styles.glass, styles.fallback, Platform.OS === 'web' ? styles.webBlur : null]}>{content}</View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    paddingHorizontal: 10,
    paddingTop: 4,
    backgroundColor: 'transparent',
  },
  glass: {
    borderRadius: 30,
    overflow: 'hidden',
    minHeight: 62,
    borderWidth: 1,
    borderColor: 'rgba(230, 228, 224, 0.95)',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  fallback: {
    backgroundColor: 'rgba(255,255,255,0.96)',
  },
  webBlur: {
    backdropFilter: 'blur(18px) saturate(140%)',
    WebkitBackdropFilter: 'blur(18px) saturate(140%)',
    backgroundColor: 'rgba(255,255,255,0.78)',
  } as any,
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingTop: 8,
    paddingBottom: 6,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    minHeight: 48,
  },
  label: {
    fontSize: 12,
    lineHeight: 14,
    color: '#7A7A7A',
    fontWeight: '500',
  },
  labelActive: {
    color: colors.gold,
    fontWeight: '600',
  },
  indicator: {
    width: 28,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'transparent',
    marginTop: 1,
  },
  indicatorActive: {
    backgroundColor: colors.gold,
  },
});
