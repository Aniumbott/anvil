import '../global.css';
import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import * as SplashScreen from 'expo-splash-screen';

import { useFonts as useArchivoBlack, ArchivoBlack_400Regular } from '@expo-google-fonts/archivo-black';
import {
  useFonts as useSpaceGrotesk,
  SpaceGrotesk_400Regular,
  SpaceGrotesk_500Medium,
  SpaceGrotesk_700Bold,
} from '@expo-google-fonts/space-grotesk';
import {
  useFonts as useJetBrainsMono,
  JetBrainsMono_400Regular,
  JetBrainsMono_500Medium,
  JetBrainsMono_700Bold,
} from '@expo-google-fonts/jetbrains-mono';

import { ThemeProvider, useTheme } from '@/design/theme';
import { ToastProvider } from '@/components/ui';
import { syncLibraryInBackground } from '@/lib/repo/library';
import { useAchievementDetection } from '@/lib/achievements/detect';

SplashScreen.preventAutoHideAsync().catch(() => {});

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60,
      gcTime: 1000 * 60 * 60 * 24,
      retry: 2,
    },
  },
});

function ThemedStatusBar() {
  const { theme } = useTheme();
  return <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />;
}

/** Mounted inside ToastProvider so the toast hook is available. */
function AchievementWatcher() {
  useAchievementDetection();
  return null;
}

export default function RootLayout() {
  const [archivoLoaded] = useArchivoBlack({ ArchivoBlack_400Regular });
  const [spaceGroteskLoaded] = useSpaceGrotesk({
    SpaceGrotesk_400Regular,
    SpaceGrotesk_500Medium,
    SpaceGrotesk_700Bold,
  });
  const [jetbrainsLoaded] = useJetBrainsMono({
    JetBrainsMono_400Regular,
    JetBrainsMono_500Medium,
    JetBrainsMono_700Bold,
  });

  const allFontsLoaded = archivoLoaded && spaceGroteskLoaded && jetbrainsLoaded;

  useEffect(() => {
    if (allFontsLoaded) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [allFontsLoaded]);

  // Kick off a background library sync once after launch. If the device is
  // offline or Firebase isn't configured this no-ops silently and the
  // bundled JSON keeps the app working.
  useEffect(() => {
    syncLibraryInBackground();
  }, []);

  if (!allFontsLoaded) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider initialPreference="light">
            <ThemedStatusBar />
            <ToastProvider>
              <AchievementWatcher />
              <Stack
                screenOptions={{
                  headerShown: false,
                  contentStyle: { backgroundColor: '#F1EFE6' },
                  // Brutalist: page changes feel like flipping a page — instant cut.
                  // Modal-style surfaces (BottomSheet) keep their slide-up via the
                  // Modal component, not Expo Router.
                  animation: 'none',
                }}
              />
            </ToastProvider>
          </ThemeProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
