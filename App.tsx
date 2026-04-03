import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, useColorScheme } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AppNavigator } from './src/navigation/AppNavigator';
import { initDatabase, seedSampleData } from './src/database/db';
import { useStore } from './src/store/useStore';
import { requestNotificationPermission } from './src/utils/notifications';
import { getTheme } from './src/constants/theme';

export default function App() {
  const [dbReady, setDbReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { loadAll, setDbReady: storeSetDbReady } = useStore();
  const colorScheme = useColorScheme();
  const theme = getTheme(colorScheme);

  useEffect(() => {
    bootstrap();
  }, []);

  const bootstrap = async () => {
    try {
      // Init DB
      await initDatabase();
      // Seed sample data (only on first run)
      await seedSampleData();
      // Load all data into Zustand store
      loadAll();
      // Request notification permission
      await requestNotificationPermission();
      // Ready!
      storeSetDbReady(true);
      setDbReady(true);
    } catch (e: any) {
      console.error('Bootstrap error:', e);
      setError(e?.message ?? 'Failed to initialize app');
    }
  };

  if (error) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}>
        <Text style={{ fontSize: 48, marginBottom: 16 }}>❌</Text>
        <Text style={[styles.errorTitle, { color: theme.colors.text }]}>Startup Error</Text>
        <Text style={[styles.errorMsg, { color: theme.colors.textMuted }]}>{error}</Text>
      </View>
    );
  }

  if (!dbReady) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}>
        <Text style={{ fontSize: 48, marginBottom: 16 }}>💰</Text>
        <Text style={[styles.loadingText, { color: theme.colors.primary }]}>Paisa Tracker</Text>
        <Text style={[styles.loadingSubtext, { color: theme.colors.textMuted }]}>Setting up your wallet...</Text>
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
        <AppNavigator />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  loadingText: {
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  loadingSubtext: {
    fontSize: 15,
    marginTop: 8,
  },
  errorTitle: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 8,
  },
  errorMsg: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
  },
});
