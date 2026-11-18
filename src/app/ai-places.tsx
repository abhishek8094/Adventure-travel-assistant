import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  AppScreen,
  BackButton,
  BrandHeader,
  EmptyState,
  LoadingState,
  Notice,
  PageHeading,
  PrimaryButton,
  TextField,
} from '@/components/adventure-ui';
import { ExternalLink } from '@/components/external-link';
import { useAuth } from '@/contexts/auth-context';
import { useAppTheme } from '@/hooks/use-app-theme';
import {
  getPlaceSuggestions,
  type PlaceAssistantResponse,
} from '@/lib/place-assistant';

export default function AIPlacesScreen() {
  const { colors } = useAppTheme();
  const { user, isLoading: isAuthLoading, isConfigured } = useAuth();
  const [destination, setDestination] = useState('');
  const [interests, setInterests] = useState('');
  const [result, setResult] = useState<PlaceAssistantResponse | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setError(null);
    setResult(null);
    setIsSearching(true);
    try {
      setResult(await getPlaceSuggestions(destination, interests));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not load place suggestions.');
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <AppScreen>
      <BrandHeader action={<BackButton label="Explore" />} />
      <PageHeading
        eyebrow="A little help from AI"
        title="Find your next place"
        subtitle="Get adventure ideas and discover real outdoor places for your destination."
      />

      {isAuthLoading ? (
        <LoadingState label="Checking your account…" />
      ) : !isConfigured ? (
        <EmptyState
          title="Connect your account first"
          body="AI place discovery needs a Supabase project and a signed-in account."
          action={<PrimaryButton onPress={() => router.push('/account')}>Set up your account</PrimaryButton>}
        />
      ) : !user ? (
        <EmptyState
          title="Sign in to discover places"
          body="Sign in to use personalized place discovery."
          action={<PrimaryButton onPress={() => router.push('/account')}>Sign in</PrimaryButton>}
        />
      ) : (
        <>
          <View style={[styles.form, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <TextField
              label="Where do you want to go?"
              value={destination}
              onChangeText={setDestination}
              placeholder="e.g. Banff, Canada"
              autoCapitalize="words"
              maxLength={100}
              returnKeyType="next"
            />
            <TextField
              label="What are you into? (optional)"
              value={interests}
              onChangeText={setInterests}
              placeholder="e.g. easy hikes, lakes, quiet spots"
              maxLength={300}
              returnKeyType="go"
              onSubmitEditing={() => void submit()}
            />
            <PrimaryButton
              onPress={() => void submit()}
              loading={isSearching}
              disabled={!destination.trim() || isSearching}>
              Suggest places
            </PrimaryButton>
            <Text style={[styles.privacyNote, { color: colors.muted }]}>
              Your destination and interests are sent securely to OpenAI and Google to generate results.
            </Text>
          </View>

          {error ? <Notice tone="error">{error}</Notice> : null}
          {isSearching ? <LoadingState label="Finding ideas and places…" /> : null}

          {result?.warnings.map((warning) => (
            <Notice key={warning} tone="error">{warning}</Notice>
          ))}

          {result && result.aiSuggestions.length === 0 && result.verifiedPlaces.length === 0 ? (
            <Notice tone="error">No suggestions could be loaded. Check the service setup and try again.</Notice>
          ) : null}

          {result?.aiSuggestions.length ? (
            <View style={styles.resultsSection}>
              <PageHeading eyebrow="AI-generated ideas" title="Adventure inspiration" />
              <Notice>
                These are suggestions, not verified listings or live trail reports. Confirm access, conditions, and
                safety guidance with official local sources before you go.
              </Notice>
              {result.aiSuggestions.map((suggestion) => (
                <View
                  key={`${suggestion.title}-${suggestion.activityType}`}
                  style={[styles.resultCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  <Text style={[styles.resultEyebrow, { color: colors.primary }]}>
                    {suggestion.activityType} · {suggestion.difficulty}
                    {suggestion.durationMinutes ? ` · about ${Math.round(suggestion.durationMinutes / 60)} hr` : ''}
                  </Text>
                  <Text style={[styles.resultTitle, { color: colors.text }]}>{suggestion.title}</Text>
                  <Text style={[styles.resultBody, { color: colors.muted }]}>{suggestion.description}</Text>
                  <Text style={[styles.noteLabel, { color: colors.text }]}>Preparation</Text>
                  <Text style={[styles.resultBody, { color: colors.muted }]}>{suggestion.preparationNotes}</Text>
                  <Text style={[styles.noteLabel, { color: colors.text }]}>Safety reminder</Text>
                  <Text style={[styles.resultBody, { color: colors.muted }]}>{suggestion.safetyNotes}</Text>
                </View>
              ))}
            </View>
          ) : null}

          {result?.verifiedPlaces.length ? (
            <View style={styles.resultsSection}>
              <PageHeading eyebrow="Google Places" title="Real places to explore" />
              {result.verifiedPlaces.map((place) => (
                <View
                  key={place.id}
                  style={[styles.resultCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  <Text style={[styles.resultEyebrow, { color: colors.primary }]}>{place.category}</Text>
                  <Text style={[styles.resultTitle, { color: colors.text }]}>{place.name}</Text>
                  <Text style={[styles.resultBody, { color: colors.muted }]}>{place.address}</Text>
                  {place.rating !== null ? (
                    <Text style={[styles.resultBody, { color: colors.muted }]}>
                      {place.rating.toFixed(1)} / 5
                      {place.userRatingCount !== null ? ` · ${place.userRatingCount} ratings` : ''}
                    </Text>
                  ) : null}
                  <ExternalLink href={place.mapsUrl} style={[styles.mapLink, { color: colors.primary }]}>
                    View in Google Maps
                  </ExternalLink>
                </View>
              ))}
              <Text style={[styles.attribution, { color: colors.muted }]}>Places data provided by Google Maps.</Text>
            </View>
          ) : null}
          {result &&
          result.verifiedPlaces.length === 0 &&
          !result.warnings.some((warning) => warning.startsWith('Verified places')) ? (
            <Notice>No matching Google Places listings were found for that search.</Notice>
          ) : null}
        </>
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  form: {
    padding: 18,
    gap: 16,
    borderRadius: 23,
    borderWidth: 1,
  },
  resultsSection: {
    gap: 14,
  },
  resultCard: {
    padding: 17,
    gap: 8,
    borderRadius: 21,
    borderWidth: 1,
  },
  resultEyebrow: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  resultTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  resultBody: {
    fontSize: 14,
    lineHeight: 20,
  },
  noteLabel: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: '800',
  },
  mapLink: {
    alignSelf: 'flex-start',
    marginTop: 3,
    fontSize: 13,
    fontWeight: '800',
  },
  attribution: {
    fontSize: 11,
  },
  privacyNote: {
    fontSize: 11,
    lineHeight: 16,
    textAlign: 'center',
  },
});
