import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  AppScreen,
  BrandHeader,
  EmptyState,
  LoadingState,
  Notice,
  PageHeading,
  Palette,
  PrimaryButton,
  TextField,
} from '@/components/adventure-ui';
import { useAuth } from '@/contexts/auth-context';
import { getTrips, createTrip } from '@/lib/trip-service';
import { isValidDate, isValidDateRange } from '@/lib/trip-validation';
import type { Trip } from '@/lib/adventure-types';
import { useAppTheme } from '@/hooks/use-app-theme';

export default function TripsScreen() {
  const { colors } = useAppTheme();
  const { user, isLoading: isAuthLoading, isConfigured } = useAuth();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!user || !isConfigured) {
      return () => {
        active = false;
      };
    }

    void getTrips(user.id)
      .then((items) => {
        if (active) {
          setTrips(items);
          setError(null);
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : 'Could not load your trips.');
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
  }, [isConfigured, user]);

  const submitTrip = async () => {
    if (!user) {
      return;
    }
    setError(null);
    if (!name.trim() || !destination.trim()) {
      setError('Add a trip name and destination to continue.');
      return;
    }
    if (startDate && !isValidDate(startDate)) {
      setError('Enter a real start date in YYYY-MM-DD format.');
      return;
    }
    if (endDate && !isValidDate(endDate)) {
      setError('Enter a real end date in YYYY-MM-DD format.');
      return;
    }
    if (startDate && endDate && !isValidDateRange(startDate, endDate)) {
      setError('The end date must be on or after the start date.');
      return;
    }

    setIsCreating(true);
    try {
      const trip = await createTrip(user.id, {
        name,
        destination,
        startDate: startDate || null,
        endDate: endDate || null,
        notes,
      });
      setTrips((current) => [trip, ...current]);
      setShowForm(false);
      setName('');
      setDestination('');
      setStartDate('');
      setEndDate('');
      setNotes('');
      router.push(`/trips/${trip.id}`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not create your trip.');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <AppScreen>
      <BrandHeader />
      <PageHeading
        eyebrow="Make it a real plan"
        title="Your trips"
        subtitle="Collect the details and leave room for the unexpected."
      />

      {error ? <Notice tone="error">{error}</Notice> : null}
      {!isConfigured ? (
        <>
          <Notice>Connect Supabase and sign in to create trips that sync to your account.</Notice>
          <PrimaryButton onPress={() => router.push('/account')}>Set up your account</PrimaryButton>
        </>
      ) : isAuthLoading ? (
        <LoadingState label="Checking your account…" />
      ) : !user ? (
        <EmptyState
          title="A trip begins with an idea"
          body="Sign in to make a plan that you can keep building later."
          action={<PrimaryButton onPress={() => router.push('/account')}>Sign in to plan a trip</PrimaryButton>}
        />
      ) : (
        <>
          <PrimaryButton onPress={() => setShowForm((current) => !current)}>
            {showForm ? 'Close trip form' : '+ Create a trip'}
          </PrimaryButton>

          {showForm ? (
            <View style={[styles.form, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.formTitle, { color: colors.text }]}>Start a new trip</Text>
              <TextField
                label="Trip name"
                value={name}
                onChangeText={setName}
                placeholder="A week in the mountains"
                returnKeyType="next"
              />
              <TextField
                label="Destination"
                value={destination}
                onChangeText={setDestination}
                placeholder="Banff, Canada"
                returnKeyType="next"
              />
              <View style={styles.dateFields}>
                <TextField
                  label="Start date (optional)"
                  value={startDate}
                  onChangeText={setStartDate}
                  placeholder="YYYY-MM-DD"
                  autoCapitalize="none"
                  style={styles.dateInput}
                />
                <TextField
                  label="End date (optional)"
                  value={endDate}
                  onChangeText={setEndDate}
                  placeholder="YYYY-MM-DD"
                  autoCapitalize="none"
                  style={styles.dateInput}
                />
              </View>
              <TextField
                label="Notes (optional)"
                value={notes}
                onChangeText={setNotes}
                placeholder="Who's coming? What are you excited about?"
                multiline
                textAlignVertical="top"
                style={styles.notesInput}
              />
              <PrimaryButton onPress={() => void submitTrip()} loading={isCreating}>
                Create trip
              </PrimaryButton>
            </View>
          ) : null}

          {isLoading ? (
            <LoadingState label="Loading your trips…" />
          ) : trips.length === 0 ? (
            <EmptyState
              title="No trips on the map yet"
              body="Give your next getaway a name. You can add dates and adventures whenever you’re ready."
            />
          ) : (
            <View style={styles.tripList}>
              {trips.map((trip) => (
                <Pressable
                  key={trip.id}
                  accessibilityRole="button"
                  onPress={() => router.push(`/trips/${trip.id}`)}
                  style={({ pressed }) => [styles.tripCard, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && styles.pressed]}>
                  <View style={[styles.tripIcon, { backgroundColor: colors.subtle }]}>
                    <Text style={[styles.tripIconText, { color: colors.primary }]}>↗</Text>
                  </View>
                  <View style={styles.tripInfo}>
                    <Text style={[styles.tripName, { color: colors.text }]}>{trip.name}</Text>
                    <Text style={[styles.tripDestination, { color: colors.primary }]}>{trip.destination}</Text>
                    <Text style={[styles.tripDates, { color: colors.muted }]}>
                      {trip.startDate
                        ? `${trip.startDate}${trip.endDate ? ` — ${trip.endDate}` : ''}`
                        : 'Dates not set'}
                    </Text>
                  </View>
                  <Text style={[styles.tripArrow, { color: colors.primary }]}>›</Text>
                </Pressable>
              ))}
            </View>
          )}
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
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E4E7DC',
  },
  formTitle: {
    color: '#183B32',
    fontSize: 19,
    fontWeight: '800',
  },
  dateFields: {
    flexDirection: 'row',
    gap: 10,
  },
  dateInput: {
    minWidth: 0,
    fontSize: 12,
  },
  notesInput: {
    minHeight: 92,
  },
  tripList: {
    gap: 12,
  },
  tripCard: {
    minHeight: 106,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    borderRadius: 21,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E4E7DC',
  },
  tripIcon: {
    width: 47,
    height: 47,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 17,
    backgroundColor: '#E5EDD9',
  },
  tripIconText: {
    color: Palette.forest,
    fontSize: 23,
    fontWeight: '700',
  },
  tripInfo: {
    flex: 1,
    gap: 3,
  },
  tripName: {
    color: Palette.ink,
    fontSize: 15,
    fontWeight: '800',
  },
  tripDestination: {
    color: Palette.forest,
    fontSize: 12,
    fontWeight: '700',
  },
  tripDates: {
    color: Palette.muted,
    fontSize: 11,
  },
  tripArrow: {
    color: Palette.forest,
    fontSize: 26,
  },
  pressed: {
    opacity: 0.75,
  },
});
