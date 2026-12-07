import { Stack } from 'expo-router';
import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { Platform, StyleSheet, View } from 'react-native';
import {
  CormorantGaramond_400Regular,
  CormorantGaramond_400Regular_Italic,
  CormorantGaramond_700Bold,
} from '@expo-google-fonts/cormorant-garamond';
import { Lato_400Regular, Lato_700Bold } from '@expo-google-fonts/lato';
import { LibreBaskerville_700Bold } from '@expo-google-fonts/libre-baskerville';
import { Background } from '../components/Background';
import { QuotesProvider } from '../storage/QuotesContext';
import { ReviewsProvider } from '../storage/ReviewsContext';
import { useColours } from '../theme/colours';

// Register the service worker in production builds only, so dev reloads are never cached.
if (
  Platform.OS === 'web' &&
  process.env.NODE_ENV === 'production' &&
  typeof window !== 'undefined' &&
  'serviceWorker' in navigator
) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/service-worker.js')
      .then(() => navigator.serviceWorker.ready)
      .then(registration => {
        // Hand the worker what this first visit already loaded (bundle, fonts, icons), once the
        // fonts have had time to arrive, so the app works offline straight after install.
        setTimeout(() => {
          const urls = performance.getEntriesByType('resource').map(entry => entry.name);
          registration.active?.postMessage({ type: 'CACHE_URLS', urls });
        }, 3000);
      })
      .catch(() => {});
  });
}

export default function RootLayout() {
  const c = useColours();

  const [fontsLoaded] = useFonts({
    CormorantGaramond: CormorantGaramond_400Regular,
    'CormorantGaramond-Italic': CormorantGaramond_400Regular_Italic,
    'CormorantGaramond-Bold': CormorantGaramond_700Bold,
    Lato: Lato_400Regular,
    'Lato-Bold': Lato_700Bold,
    // The big opening quote mark on the quote story.
    'LibreBaskerville-Bold': LibreBaskerville_700Bold,
  });

  if (!fontsLoaded) return <View style={{ flex: 1, backgroundColor: c.bg }} />;

  // React Navigation paints every screen with its own light grey (#F2F2F2) unless told otherwise,
  // which hides the page colour and the background behind it. Make its surfaces transparent.
  const navTheme = {
    ...DefaultTheme,
    colors: { ...DefaultTheme.colors, background: 'transparent', card: 'transparent' },
  };

  const content = (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <Background colours={c} animated />
      <ReviewsProvider>
        <QuotesProvider>
          <ThemeProvider value={navTheme}>
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: 'transparent' } }}>
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="story" />
              <Stack.Screen name="quote-story" />
              <Stack.Screen name="about" />
              <Stack.Screen
                name="edit"
                options={{
                  presentation: 'transparentModal',
                  animation: 'slide_from_bottom',
                  contentStyle: { backgroundColor: 'transparent' },
                }}
              />
              <Stack.Screen
                name="quote-edit"
                options={{
                  presentation: 'transparentModal',
                  animation: 'slide_from_bottom',
                  contentStyle: { backgroundColor: 'transparent' },
                }}
              />
            </Stack>
          </ThemeProvider>
        </QuotesProvider>
      </ReviewsProvider>
      <StatusBar style="dark" />
    </View>
  );

  if (Platform.OS === 'web') {
    return (
      <View style={[styles.webOuter, { backgroundColor: c.bg }]}>
        <View style={styles.webInner}>{content}</View>
      </View>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  webOuter: { flex: 1, alignItems: 'center' },
  webInner: { flex: 1, width: '100%', maxWidth: 480, overflow: 'hidden' },
});
