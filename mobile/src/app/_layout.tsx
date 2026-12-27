import React, { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { initializeDatabase } from '@/database/database';
import { colors } from '@/design-system/colors';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      initializeDatabase();
    } finally {
      setReady(true);
      SplashScreen.hideAsync().catch(() => {});
    }
  }, []);

  if (!ready) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="welcome" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="module/[id]" options={{ headerShown: true, title: 'Module', headerTintColor: colors.primary }} />
        <Stack.Screen name="document/[id]" options={{ headerShown: true, title: 'Document', headerTintColor: colors.primary }} />
        <Stack.Screen name="documents" options={{ headerShown: true, title: 'Tous les documents', headerTintColor: colors.primary }} />
        <Stack.Screen name="scanner" options={{ headerShown: false, title: 'Scanner' }} />
        <Stack.Screen name="scan-preview" options={{ headerShown: true, title: 'Aperçu des pages', headerTintColor: colors.primary }} />
        <Stack.Screen name="scan-save" options={{ headerShown: true, title: 'Enregistrer le PDF', headerTintColor: colors.primary }} />
        <Stack.Screen name="import" options={{ headerShown: true, title: 'Importer un PDF', headerTintColor: colors.primary }} />
      </Stack>
    </GestureHandlerRootView>
  );
}


