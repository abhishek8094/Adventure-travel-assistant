import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import {
  AdventureCard,
  AppScreen,
  BrandHeader,
  EmptyState,
  LoadingState,
  Notice,
  PageHeading,
  Pill,
  PrimaryButton,
} from '@/components/adventure-ui';
import { getAdventures } from '@/lib/adventure-service';
import { filterAdventures } from '@/lib/adventure-filters';
import type { Adventure, Difficulty } from '@/lib/adventure-types';
import { useAppTheme } from '@/hooks/use-app-theme';

const ACTIVITY_FILTERS = ['All', 'Hiking', 'Kayaking', 'Camping'];
const DIFFICULTY_FILTERS: ('All levels' | Difficulty)[] = ['All levels', 'Easy', 'Moderate', 'Hard'];

export default function ExploreScreen() {
  const { colors } = useAppTheme();
  const [adventures, setAdventures] = useState<Adventure[]>([]);
  const [query, setQuery] = useState('');
  const [activity, setActivity] = useState('All');
  const [difficulty, setDifficulty] = useState<(typeof DIFFICULTY_FILTERS)[number]>('All levels');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void getAdventures()
      .then((items) => {
        if (active) {
          setAdventures(items);
          setError(null);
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

  const filteredAdventures = filterAdventures(adventures, { query, activity, difficulty });

  return (
    <AppScreen>
      <BrandHeader />
      <PageHeading
        eyebrow="Find your outside"
        title="Explore"
        subtitle="A good adventure can start with one small search."
      />

      <PrimaryButton onPress={() => router.push('/ai-places')}>✨ Find places with AI</PrimaryButton>

      <View style={[styles.searchBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <TextInput
          accessibilityLabel="Search adventures"
          value={query}
          onChangeText={setQuery}
          placeholder="Search a place or activity"
          placeholderTextColor={colors.muted}
          returnKeyType="search"
          style={[styles.searchInput, { color: colors.text }]}
        />
        <View style={styles.searchIcon}>
          <View style={[styles.searchLens, { borderColor: colors.primary }]} />
          <View style={[styles.searchHandle, { backgroundColor: colors.primary }]} />
        </View>
      </View>

      <View style={styles.filters}>
        {ACTIVITY_FILTERS.map((filter) => (
          <Pill
            key={filter}
            label={filter}
            selected={activity === filter}
            onPress={() => setActivity(filter)}
          />
        ))}
      </View>
      <View style={styles.filters}>
        {DIFFICULTY_FILTERS.map((filter) => (
          <Pill
            key={filter}
            label={filter}
            selected={difficulty === filter}
            onPress={() => setDifficulty(filter)}
          />
        ))}
      </View>

      {error ? <Notice tone="error">{error}</Notice> : null}
      {isLoading ? (
        <LoadingState />
      ) : filteredAdventures.length ? (
        <>
          <View style={styles.resultsHeading}>
            <PageHeading
              eyebrow={`${filteredAdventures.length} ${filteredAdventures.length === 1 ? 'adventure' : 'adventures'}`}
              title={query || activity !== 'All' || difficulty !== 'All levels' ? 'Your results' : 'Go get lost'}
            />
          </View>
          {filteredAdventures.map((adventure) => (
            <AdventureCard key={adventure.id} adventure={adventure} />
          ))}
        </>
      ) : (
        <EmptyState
          title={error ? 'Adventures are unavailable' : 'Nothing on this trail'}
          body={
            error
              ? 'Check your connection or Supabase setup, then try again.'
              : 'Try a different search or clear one of your filters.'
          }
        />
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  searchBox: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderRadius: 17,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E4E7DC',
  },
  searchInput: {
    flex: 1,
    paddingVertical: 14,
    color: '#183B32',
    fontSize: 14,
  },
  searchIcon: {
    width: 20,
    height: 20,
    position: 'relative',
  },
  searchLens: {
    position: 'absolute',
    left: 1,
    top: 1,
    width: 13,
    height: 13,
    borderWidth: 2,
    borderColor: '#235A49',
    borderRadius: 7,
  },
  searchHandle: {
    position: 'absolute',
    width: 7,
    height: 2,
    right: 1,
    bottom: 3,
    backgroundColor: '#235A49',
    transform: [{ rotate: '45deg' }],
  },
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  resultsHeading: {
    paddingTop: 5,
  },
});
