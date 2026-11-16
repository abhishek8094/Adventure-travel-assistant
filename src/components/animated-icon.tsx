import { Image } from 'expo-image';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated, { FadeIn, FadeOut, ZoomIn } from 'react-native-reanimated';

export function AnimatedSplashOverlay() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    void SplashScreen.hideAsync().catch((error: unknown) => {
      console.error('Unable to hide the native splash screen.', error);
    });

    const timeout = setTimeout(() => setVisible(false), 1200);
    return () => clearTimeout(timeout);
  }, []);

  if (!visible) {
    return null;
  }

  return (
    <Animated.View
      accessibilityLabel="Wild Roam"
      entering={FadeIn.duration(220)}
      exiting={FadeOut.duration(320)}
      style={styles.overlay}>
      <Animated.View entering={ZoomIn.duration(650)} style={styles.brand}>
        <Image
          accessibilityLabel="Wild Roam mountain and trail logo"
          contentFit="contain"
          source={require('@/assets/images/splash-icon.png')}
          style={styles.logo}
        />
        <Text style={styles.name}>WILD ROAM</Text>
        <Text style={styles.tagline}>FIND YOUR WAY OUT THERE</Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    backgroundColor: '#183B32',
    justifyContent: 'center',
    zIndex: 1000,
  },
  brand: {
    alignItems: 'center',
  },
  logo: {
    height: 132,
    width: 132,
  },
  name: {
    color: '#F6F4ED',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 4,
    marginTop: 16,
  },
  tagline: {
    color: '#D7EDB5',
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 2,
    marginTop: 8,
  },
});
