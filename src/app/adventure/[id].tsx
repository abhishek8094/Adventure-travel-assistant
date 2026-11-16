import { Image } from 'expo-image';
import { useLocalSearchParams, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  AppScreen,
  BackButton,
  LoadingState,
  Notice,
  Palette,
  Pill,
  PrimaryButton,
  SaveAdventureButton,
} from '@/components/adventure-ui';
import { getAdventure } from '@/lib/adventure-service';
import { useAppTheme } from '@/hooks/use-app-theme';
import type { Adventure } from '@/lib/adventure-types';

export default function AdventureDetailScreen() {
  const { colors } = useAppTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const adventureId = Array.isArray(id) ? id[0] : id;
  const [adventure, setAdventure] = useState<Adventure | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!adventureId) {
      return;
    }

    void getAdventure(adventureId)
      .then((item) => {
        if (active) {
          setAdventure(item);
          if (!item) {
            setError('This adventure is no longer available.');
          }
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : 'Could not load this adventure.');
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
  }, [adventureId]);

  return (
    <AppScreen>
      <BackButton label="Explore" />
      {!adventureId ? (
        <Notice tone="error">This adventure could not be found.</Notice>
      ) : isLoading ? (
        <LoadingState label="Opening this adventure…" />
      ) : error && !adventure ? (
        <Notice tone="error">{error}</Notice>
      ) : adventure ? (
        <>
          <View style={styles.hero}>
            {adventure.imageUrl ? (
              <Image source={{ uri: adventure.imageUrl }} style={StyleSheet.absoluteFill} contentFit="cover" />
            ) : null}
            <View style={styles.heroShade} />
            <View style={styles.heroLabels}>
              <Pill label={adventure.activityType} selected />
              <Pill label={adventure.difficulty} />
            </View>
            <Text style={styles.destination}>{adventure.destination}</Text>
            <Text style={styles.title}>{adventure.title}</Text>
          </View>

          <View style={[styles.quickInfo, { backgroundColor: colors.surface }]}>
            <View>
              <Text style={[styles.infoLabel, { color: colors.muted }]}>TIME OUT THERE</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>
                {adventure.durationMinutes
                  ? `${Math.floor(adventure.durationMinutes / 60)}${adventure.durationMinutes % 60 ? `h ${adventure.durationMinutes % 60}m` : ' hours'}`
                  : 'Flexible'}
              </Text>
            </View>
            <View style={[styles.infoDivider, { backgroundColor: colors.border }]} />
            <View>
              <Text style={[styles.infoLabel, { color: colors.muted }]}>GOOD FOR</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>{adventure.activityType}</Text>
            </View>
            <SaveAdventureButton adventureId={adventure.id} title={adventure.title} />
          </View>

          <Text style={[styles.description, { color: colors.text }]}>{adventure.description}</Text>

          <View style={[styles.noteCard, { backgroundColor: colors.subtle }]}>
            <Text style={[styles.noteEyebrow, { color: colors.primary }]}>BEFORE YOU GO</Text>
            <Text style={[styles.noteTitle, { color: colors.text }]}>Pack for the day</Text>
            <Text style={[styles.noteBody, { color: colors.subtleText }]}>{adventure.preparationNotes}</Text>
          </View>

          <View style={[styles.noteCard, styles.safetyCard, { backgroundColor: colors.warning }]}>
            <Text style={[styles.safetyEyebrow, { color: colors.warningText }]}>A NOTE ON SAFETY</Text>
            <Text style={[styles.noteTitle, { color: colors.text }]}>Know before you go</Text>
            <Text style={[styles.noteBody, { color: colors.subtleText }]}>{adventure.safetyNotes}</Text>
            <Text style={[styles.disclaimer, { color: colors.warningText }]}>
              This is general guidance, not a live trail report. Check official local information before travel.
            </Text>
          </View>

          <PrimaryButton onPress={() => router.push('/trips')}>Add to a trip plan</PrimaryButton>
          {error ? <Notice tone="error">{error}</Notice> : null}
        </>
      ) : null}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  hero: {
    height: 360,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    padding: 22,
    borderRadius: 28,
    backgroundColor: '#9BAE91',
  },
  heroShade: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(17, 42, 34, 0.30)',
  },
  heroLabels: {
    position: 'absolute',
    top: 17,
    left: 17,
    flexDirection: 'row',
    gap: 8,
  },
  destination: {
    color: '#EDF2E8',
    fontSize: 13,
    fontWeight: '700',
  },
  title: {
    maxWidth: 350,
    marginTop: 5,
    color: '#fff',
    fontSize: 36,
    lineHeight: 40,
    fontWeight: '800',
    letterSpacing: -1,
  },
  quickInfo: {
    minHeight: 73,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 15,
    paddingVertical: 11,
    borderRadius: 19,
    backgroundColor: '#fff',
  },
  infoLabel: {
    color: '#747C72',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  infoValue: {
    marginTop: 4,
    color: '#183B32',
    fontSize: 13,
    fontWeight: '800',
  },
  infoDivider: {
    width: 1,
    height: 31,
    backgroundColor: '#E4E7DC',
  },
  description: {
    color: '#183B32',
    fontSize: 17,
    lineHeight: 26,
  },
  noteCard: {
    padding: 19,
    gap: 8,
    borderRadius: 22,
    backgroundColor: '#E8EDE2',
  },
  safetyCard: {
    backgroundColor: '#F1EAE0',
  },
  noteEyebrow: {
    color: '#235A49',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  safetyEyebrow: {
    color: '#8E553C',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  noteTitle: {
    color: Palette.ink,
    fontSize: 18,
    fontWeight: '800',
  },
  noteBody: {
    color: '#536155',
    fontSize: 14,
    lineHeight: 21,
  },
  disclaimer: {
    paddingTop: 4,
    color: '#795B49',
    fontSize: 11,
    lineHeight: 16,
  },
});
