import { Image } from 'expo-image';
import { useLocalSearchParams, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  AppScreen,
  BackButton,
  LoadingState,
  Notice,
  PageHeading,
  Palette,
  PrimaryButton,
  SectionTitle,
} from '@/components/adventure-ui';
import { useAuth } from '@/contexts/auth-context';
import { getAdventures } from '@/lib/adventure-service';
import type { Adventure, PlannedAdventure, Trip } from '@/lib/adventure-types';
import {
  addAdventureToTrip,
  deleteTrip,
  getTrip,
  removeAdventureFromTrip,
} from '@/lib/trip-service';
import { useAppTheme } from '@/hooks/use-app-theme';

async function loadTripData(tripId: string, userId: string) {
  const [tripResult, adventureList] = await Promise.all([
    getTrip(tripId, userId),
    getAdventures(),
  ]);
  return { tripResult, adventureList };
}

export default function TripDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const tripId = Array.isArray(id) ? id[0] : id;
  const { colors } = useAppTheme();
  const { user, isLoading: isAuthLoading } = useAuth();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [plannedAdventures, setPlannedAdventures] = useState<PlannedAdventure[]>([]);
  const [adventures, setAdventures] = useState<Adventure[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isWorking, setIsWorking] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!user || !tripId) {
      return () => {
        active = false;
      };
    }

    void loadTripData(tripId, user.id)
      .then(({ tripResult, adventureList }) => {
        if (!active) {
          return;
        }
        if (!tripResult) {
          setTrip(null);
          setError('This trip is unavailable or you do not have permission to view it.');
          return;
        }
        setTrip(tripResult.trip);
        setPlannedAdventures(tripResult.plannedAdventures);
        setAdventures(adventureList);
        setError(null);
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : 'Could not load this trip.');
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
  }, [tripId, user]);

  const addAdventure = async (adventureId: string) => {
    if (!tripId || !user) {
      return;
    }
    setIsWorking(true);
    setError(null);
    try {
      await addAdventureToTrip(tripId, adventureId);
      const { tripResult, adventureList } = await loadTripData(tripId, user.id);
      if (!tripResult) {
        setError('This trip is unavailable or you do not have permission to view it.');
        return;
      }
      setTrip(tripResult.trip);
      setPlannedAdventures(tripResult.plannedAdventures);
      setAdventures(adventureList);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not add that adventure.');
    } finally {
      setIsWorking(false);
    }
  };

  const removeAdventure = async (linkId: string) => {
    setIsWorking(true);
    setError(null);
    try {
      await removeAdventureFromTrip(linkId);
      setPlannedAdventures((current) => current.filter((item) => item.id !== linkId));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not remove that adventure.');
    } finally {
      setIsWorking(false);
    }
  };

  const handleDelete = async () => {
    if (!tripId) {
      return;
    }
    setIsWorking(true);
    setError(null);
    try {
      await deleteTrip(tripId);
      router.replace('/trips');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not delete this trip.');
      setIsWorking(false);
    }
  };

  const plannedIds = new Set(plannedAdventures.map((item) => item.adventureId));

  return (
    <AppScreen>
      <BackButton label="Your trips" />
      {!tripId ? (
        <Notice tone="error">This trip could not be found.</Notice>
      ) : isAuthLoading ? (
        <LoadingState label="Opening your trip…" />
      ) : !user ? (
        <Notice tone="error">Sign in to view this trip and manage its plan.</Notice>
      ) : isLoading ? (
        <LoadingState label="Opening your trip…" />
      ) : error && !trip ? (
        <Notice tone="error">{error}</Notice>
      ) : trip ? (
        <>
          <PageHeading eyebrow={trip.destination} title={trip.name} />
          <View style={[styles.tripSummary, { backgroundColor: colors.primary }]}>
            <Text style={[styles.summaryLabel, { color: colors.accent }]}>TRAVEL DATES</Text>
            <Text style={[styles.summaryValue, { color: colors.primaryText }]}>
              {trip.startDate
                ? `${trip.startDate}${trip.endDate ? ` — ${trip.endDate}` : ''}`
                : 'Not set yet'}
            </Text>
            {trip.notes ? <Text style={[styles.summaryNotes, { color: colors.primaryText }]}>{trip.notes}</Text> : null}
          </View>

          {error ? <Notice tone="error">{error}</Notice> : null}
          <SectionTitle title={`On the plan · ${plannedAdventures.length}`} />
          {plannedAdventures.length ? (
            <View style={styles.plannedList}>
              {plannedAdventures.map((item) => (
                <View key={item.id} style={[styles.plannedCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => router.push(`/adventure/${item.adventureId}`)}
                    style={styles.plannedMain}>
                    {item.adventure.imageUrl ? (
                      <Image source={{ uri: item.adventure.imageUrl }} style={styles.plannedImage} contentFit="cover" />
                    ) : (
                      <View style={[styles.plannedImage, styles.imageFallback, { backgroundColor: colors.imageFallback }]} />
                    )}
                    <View style={styles.plannedCopy}>
                      <Text style={[styles.plannedTitle, { color: colors.text }]} numberOfLines={2}>{item.adventure.title}</Text>
                      <Text style={[styles.plannedDestination, { color: colors.muted }]} numberOfLines={1}>{item.adventure.destination}</Text>
                    </View>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Remove ${item.adventure.title} from trip`}
                    disabled={isWorking}
                    onPress={() => void removeAdventure(item.id)}
                    style={styles.removeButton}>
                    <Text style={[styles.removeButtonText, { color: colors.danger }]}>Remove</Text>
                  </Pressable>
                </View>
              ))}
            </View>
          ) : (
            <View style={[styles.emptyPlan, { backgroundColor: colors.subtle }]}>
              <Text style={[styles.emptyPlanTitle, { color: colors.text }]}>A blank page, in the best way.</Text>
              <Text style={[styles.emptyPlanBody, { color: colors.muted }]}>Add an adventure below to start shaping your trip.</Text>
            </View>
          )}

          <SectionTitle title="Add an adventure" />
          <View style={[styles.addList, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            {adventures.map((adventure) => {
              const isPlanned = plannedIds.has(adventure.id);
              return (
                <View key={adventure.id} style={[styles.addRow, { borderBottomColor: colors.border }]}>
                  <View style={styles.addCopy}>
                    <Text style={[styles.addTitle, { color: colors.text }]}>{adventure.title}</Text>
                    <Text style={[styles.addDestination, { color: colors.muted }]}>{adventure.destination}</Text>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ disabled: isPlanned || isWorking }}
                    disabled={isPlanned || isWorking}
                    onPress={() => void addAdventure(adventure.id)}
                    style={[
                      styles.addButton,
                      { backgroundColor: colors.primary },
                      isPlanned && [styles.addButtonDone, { backgroundColor: colors.subtle }],
                    ]}>
                    <Text style={[
                      styles.addButtonText,
                      { color: colors.primaryText },
                      isPlanned && [styles.addButtonTextDone, { color: colors.muted }],
                    ]}>
                      {isPlanned ? 'Added' : '+ Add'}
                    </Text>
                  </Pressable>
                </View>
              );
            })}
          </View>

          <View style={styles.deleteZone}>
            {confirmDelete ? (
              <>
                <Notice tone="error">Delete “{trip.name}” and its planned adventures? This cannot be undone.</Notice>
                <View style={styles.deleteActions}>
                  <PrimaryButton variant="danger" onPress={() => void handleDelete()} loading={isWorking}>
                    Confirm delete
                  </PrimaryButton>
                  <PrimaryButton variant="quiet" onPress={() => setConfirmDelete(false)}>
                    Keep trip
                  </PrimaryButton>
                </View>
              </>
            ) : (
              <PrimaryButton variant="quiet" onPress={() => setConfirmDelete(true)}>
                Delete this trip
              </PrimaryButton>
            )}
          </View>
        </>
      ) : null}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  tripSummary: {
    padding: 18,
    gap: 6,
    borderRadius: 22,
    backgroundColor: Palette.ink,
  },
  summaryLabel: {
    color: Palette.lime,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  summaryValue: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '800',
  },
  summaryNotes: {
    paddingTop: 6,
    color: '#D5DED4',
    fontSize: 13,
    lineHeight: 19,
  },
  plannedList: {
    gap: 11,
  },
  plannedCard: {
    padding: 10,
    gap: 7,
    borderRadius: 18,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E4E7DC',
  },
  plannedMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  plannedImage: {
    width: 66,
    height: 66,
    borderRadius: 13,
    backgroundColor: Palette.moss,
  },
  imageFallback: {
    backgroundColor: Palette.moss,
  },
  plannedCopy: {
    flex: 1,
    gap: 4,
  },
  plannedTitle: {
    color: Palette.ink,
    fontSize: 14,
    fontWeight: '800',
  },
  plannedDestination: {
    color: Palette.muted,
    fontSize: 11,
  },
  removeButton: {
    alignSelf: 'flex-end',
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  removeButtonText: {
    color: Palette.red,
    fontSize: 11,
    fontWeight: '700',
  },
  emptyPlan: {
    padding: 19,
    gap: 6,
    borderRadius: 18,
    backgroundColor: '#E9EDE3',
  },
  emptyPlanTitle: {
    color: Palette.ink,
    fontSize: 15,
    fontWeight: '800',
  },
  emptyPlanBody: {
    color: Palette.muted,
    fontSize: 13,
    lineHeight: 18,
  },
  addList: {
    overflow: 'hidden',
    borderRadius: 19,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E4E7DC',
  },
  addRow: {
    minHeight: 67,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#EDF0E8',
  },
  addCopy: {
    flex: 1,
    gap: 4,
  },
  addTitle: {
    color: Palette.ink,
    fontSize: 13,
    fontWeight: '800',
  },
  addDestination: {
    color: Palette.muted,
    fontSize: 11,
  },
  addButton: {
    minWidth: 62,
    minHeight: 37,
    paddingHorizontal: 11,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: Palette.ink,
  },
  addButtonDone: {
    backgroundColor: '#E9EDE3',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '800',
  },
  addButtonTextDone: {
    color: Palette.muted,
  },
  deleteZone: {
    alignItems: 'center',
    paddingTop: 10,
  },
  deleteActions: {
    width: '100%',
    gap: 4,
  },
});
