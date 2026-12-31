import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Orientation from 'react-native-orientation-locker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import codePush from '@revopush/react-native-code-push';
import { QueryClientProvider } from '@tanstack/react-query';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import {
  initialWindowMetrics,
  SafeAreaProvider,
} from 'react-native-safe-area-context';
import { CodePushUpdater } from './src/core/components/CodePushUpdater';
import { IosPopupHost } from './src/core/components/IosPopupHost';
import { MaintenanceOverlay } from './src/core/components/MaintenanceOverlay';
import { VersionGateOverlay } from './src/core/components/VersionGateOverlay';
import { useRealtimeSync } from './src/core/hooks/useRealtimeSync';
import RootNavigation from './src/core/navigation/RootNavigation';
import { authStore } from './src/core/store/authStore';
import { brewSession } from './src/core/store/brewSessionStore';
import { localeStore } from './src/core/store/localeStore';
import { ThemeProvider, ThemedStatusBar, useTheme } from './src/core/theme';
import {
  clearPersistedQueryCache,
  hydrateQueryCache,
  queryClient,
  subscribeQueryCachePersistence,
} from './src/core/util/queryClient';
import { AppErrorBoundary } from './src/core/wrapper/errors';

const AppContent = () => {
  const { theme } = useTheme();
  useRealtimeSync();

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.background }]}>
      <ThemedStatusBar />
      <AppErrorBoundary>
        <RootNavigation />
      </AppErrorBoundary>
      <IosPopupHost />
      <CodePushUpdater />
      <MaintenanceOverlay />
      <VersionGateOverlay />
    </View>
  );
};

const App = () => {
  useEffect(() => {
    authStore.hydrate();
    localeStore.hydrate();
    hydrateQueryCache().catch(() => {});
    Orientation.lockToPortrait();
    const unsubPersist = subscribeQueryCachePersistence();
    const unsubAuthClear = authStore.onClearSession(() => {
      clearPersistedQueryCache().catch(() => {});
      brewSession.resetToday();
    });
    return () => {
      unsubPersist();
      unsubAuthClear();
    };
  }, []);

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider storage={AsyncStorage}>
            <AppContent />
          </ThemeProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
};

export default codePush({
  checkFrequency: codePush.CheckFrequency.MANUAL,
})(App);

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
