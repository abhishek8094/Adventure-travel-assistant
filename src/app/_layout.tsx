import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { AppearanceProvider, useAppearance } from '@/contexts/appearance-context';
import { AuthProvider } from '@/contexts/auth-context';
import { SavedAdventuresProvider } from '@/contexts/saved-adventures-context';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppearanceProvider>
        <ThemedNavigation />
      </AppearanceProvider>
    </SafeAreaProvider>
  );
}

function ThemedNavigation() {
  const { scheme } = useAppearance();

  return (
    <ThemeProvider value={scheme === 'dark' ? DarkTheme : DefaultTheme}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <AuthProvider>
        <SavedAdventuresProvider>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="adventure/[id]" />
            <Stack.Screen name="trips/[id]" />
            <Stack.Screen name="ai-places" />
          </Stack>
          <AnimatedSplashOverlay />
        </SavedAdventuresProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
