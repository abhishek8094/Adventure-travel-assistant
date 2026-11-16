import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  AdventureCard,
  AppScreen,
  BrandHeader,
  LoadingState,
  Notice,
  Palette,
  PrimaryButton,
  SectionTitle,
} from '@/components/adventure-ui';
import { useAuth } from '@/contexts/auth-context';
import { useAppTheme } from '@/hooks/use-app-theme';
import { getAdventures } from '@/lib/adventure-service';
import type { Adventure } from '@/lib/adventure-types';

export default function DiscoverScreen() {
  const { user } = useAuth();
  const { colors } = useAppTheme();
  const [adventures, setAdventures] = useState<Adventure[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void getAdventures()
      .then((items) => {
        if (active) {
          setAdventures(items);
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : 'Could not load adventures.');
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <AppScreen>
      <BrandHeader
        action={
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/account')}
            style={[styles.accountButton, { backgroundColor: colors.subtle }]}>
            <Text style={[styles.accountButtonText, { color: colors.text }]}>{user ? 'MY ACCOUNT' : 'SIGN IN'}</Text>
          </Pressable>
        }
      />

      <View style={styles.hero}>
        <Text style={styles.heroKicker}>THE OUTSIDE IS CALLING</Text>
        <Text style={styles.heroTitle}>
          Find your{'\n'}
          <Text style={styles.heroTitleAccent}>next wild</Text> place.
        </Text>
        <Text style={styles.heroBody}>
          Good days start out there. Find an adventure that feels like yours.
        </Text>
        <PrimaryButton onPress={() => router.push('/explore')} style={styles.heroButton}>
          Explore adventures <Text style={styles.buttonArrow}>↗</Text>
        </PrimaryButton>
        <View style={styles.heroOrbit} />
        <View style={styles.heroStamp}>
          <Text style={styles.heroStampText}>GO{'\n'}FAR</Text>
        </View>
      </View>

      <View style={styles.quickFacts}>
        <View style={styles.quickFact}>
          <Text style={[styles.quickFactNumber, { color: colors.primary }]}>01</Text>
          <Text style={[styles.quickFactLabel, { color: colors.text }]}>Find a trail</Text>
        </View>
        <View style={[styles.quickFactDivider, { backgroundColor: colors.border }]} />
        <View style={styles.quickFact}>
          <Text style={[styles.quickFactNumber, { color: colors.primary }]}>02</Text>
          <Text style={[styles.quickFactLabel, { color: colors.text }]}>Make a plan</Text>
        </View>
        <View style={[styles.quickFactDivider, { backgroundColor: colors.border }]} />
        <View style={styles.quickFact}>
          <Text style={[styles.quickFactNumber, { color: colors.primary }]}>03</Text>
          <Text style={[styles.quickFactLabel, { color: colors.text }]}>Get out there</Text>
        </View>
      </View>

      {error ? <Notice tone="error">{error}</Notice> : null}
      <SectionTitle
        title="A little inspiration"
        action={
          <Pressable accessibilityRole="button" onPress={() => router.push('/explore')}>
            <Text style={[styles.seeAll, { color: colors.primary }]}>SEE ALL ↗</Text>
          </Pressable>
        }
      />
      {isLoading ? (
        <LoadingState label="Finding your next adventure…" />
      ) : adventures.length > 0 ? (
        adventures.slice(0, 3).map((adventure) => (
          <AdventureCard key={adventure.id} adventure={adventure} compact />
        ))
      ) : (
        <Notice>No published adventures yet. Please check back soon.</Notice>
      )}
      <View style={[styles.safetyNote, { backgroundColor: colors.subtle }]}>
        <Text style={[styles.safetyGlyph, { color: colors.primary }]}>✳</Text>
        <Text style={[styles.safetyText, { color: colors.muted }]}>
          Trail conditions change. Always check local guidance before heading out.
        </Text>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  accountButton: {
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 16,
    backgroundColor: '#E8EDE2',
  },
  accountButtonText: {
    color: Palette.ink,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  hero: {
    minHeight: 354,
    overflow: 'hidden',
    justifyContent: 'center',
    paddingHorizontal: 25,
    paddingVertical: 26,
    borderRadius: 30,
    backgroundColor: Palette.ink,
  },
  heroKicker: {
    color: Palette.lime,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
  },
  heroTitle: {
    marginTop: 14,
    color: '#F7F5EB',
    fontSize: 49,
    lineHeight: 51,
    fontWeight: '800',
    letterSpacing: -2,
  },
  heroTitleAccent: {
    color: Palette.lime,
    fontStyle: 'italic',
  },
  heroBody: {
    maxWidth: 250,
    marginTop: 13,
    color: '#D5DED4',
    fontSize: 14,
    lineHeight: 21,
  },
  heroButton: {
    alignSelf: 'flex-start',
    marginTop: 23,
    backgroundColor: Palette.lime,
  },
  buttonArrow: {
    color: Palette.ink,
    fontWeight: '900',
  },
  heroOrbit: {
    position: 'absolute',
    width: 235,
    height: 235,
    right: -79,
    top: -34,
    borderWidth: 1,
    borderColor: 'rgba(215,237,181,0.25)',
    borderRadius: 120,
  },
  heroStamp: {
    position: 'absolute',
    right: 27,
    bottom: 30,
    width: 72,
    height: 72,
    borderWidth: 1,
    borderColor: 'rgba(215,237,181,0.65)',
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '10deg' }],
  },
  heroStampText: {
    color: Palette.lime,
    fontSize: 12,
    lineHeight: 14,
    fontWeight: '900',
    letterSpacing: 2,
    textAlign: 'center',
  },
  quickFacts: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  quickFact: {
    gap: 5,
  },
  quickFactNumber: {
    color: Palette.forest,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  quickFactLabel: {
    color: Palette.ink,
    fontSize: 12,
    fontWeight: '600',
  },
  quickFactDivider: {
    height: 29,
    width: 1,
    backgroundColor: '#DDE1D6',
  },
  seeAll: {
    color: Palette.forest,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  safetyNote: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#ECEEE5',
  },
  safetyGlyph: {
    color: Palette.forest,
    fontSize: 18,
  },
  safetyText: {
    flex: 1,
    color: Palette.muted,
    fontSize: 12,
    lineHeight: 18,
  },
});
