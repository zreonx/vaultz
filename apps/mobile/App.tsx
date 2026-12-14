import React from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider, useTheme } from '@/context/ThemeContext';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { WorkspaceProvider, useWorkspace } from '@/context/WorkspaceContext';
import { OfflineSyncProvider } from '@/context/OfflineSyncContext';
import { TutorialProvider } from '@/context/TutorialContext';
import { RootNavigator } from '@/navigation/RootNavigator';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 1000 * 30, // 30 seconds
    },
  },
});

function InnerApp() {
  const { colors, isDark } = useTheme();
  const { refetchAll } = useWorkspace();
  const { recordUserActivity } = useAuth();

  return (
    <View
      style={{ flex: 1, backgroundColor: colors.background }}
      onTouchStart={recordUserActivity}
    >
      <OfflineSyncProvider onSyncSuccess={refetchAll}>
        <TutorialProvider>
          <StatusBar style={isDark ? "light" : "dark"} />
          <RootNavigator />
        </TutorialProvider>
      </OfflineSyncProvider>
    </View>
  );
}

function AppContent() {
  return (
    <AuthProvider>
      <WorkspaceProvider>
        <InnerApp />
      </WorkspaceProvider>
    </AuthProvider>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <AppContent />
        </ThemeProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
