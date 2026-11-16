import type { Adventure, PlannedAdventure, Trip } from './adventure-types';
import type { AdventureRow, TripAdventureRow, TripRow } from './database.types';
import { supabase } from './supabase';

function toTrip(row: TripRow): Trip {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    destination: row.destination,
    startDate: row.start_date,
    endDate: row.end_date,
    notes: row.notes,
    createdAt: row.created_at,
  };
}

function toAdventure(row: AdventureRow): Adventure {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    destination: row.destination,
    activityType: row.activity_type,
    difficulty: row.difficulty,
    durationMinutes: row.duration_minutes,
    preparationNotes: row.preparation_notes,
    safetyNotes: row.safety_notes,
    imageUrl: row.image_url,
  };
}

function requireSupabase() {
  if (!supabase) {
    throw new Error('Connect a Supabase project to manage trips.');
  }
  return supabase;
}

export async function getTrips(userId: string): Promise<Trip[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('trips')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) {
    throw error;
  }
  return data.map(toTrip);
}

export async function createTrip(
  userId: string,
  input: Pick<Trip, 'name' | 'destination' | 'startDate' | 'endDate' | 'notes'>,
): Promise<Trip> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('trips')
    .insert({
      user_id: userId,
      name: input.name.trim(),
      destination: input.destination.trim(),
      start_date: input.startDate,
      end_date: input.endDate,
      notes: input.notes.trim(),
    })
    .select('*')
    .single();
  if (error) {
    throw error;
  }
  return toTrip(data);
}

export async function getTrip(
  tripId: string,
  userId: string,
): Promise<{ trip: Trip; plannedAdventures: PlannedAdventure[] } | null> {
  const client = requireSupabase();
  const { data: tripRow, error: tripError } = await client
    .from('trips')
    .select('*')
    .eq('id', tripId)
    .eq('user_id', userId)
    .maybeSingle();
  if (tripError) {
    throw tripError;
  }
  if (!tripRow) {
    return null;
  }

  const { data: links, error: linksError } = await client
    .from('trip_adventures')
    .select('*')
    .eq('trip_id', tripId)
    .order('position');
  if (linksError) {
    throw linksError;
  }
  const adventureIds = links.map((link: TripAdventureRow) => link.adventure_id);
  if (adventureIds.length === 0) {
    return { trip: toTrip(tripRow), plannedAdventures: [] };
  }

  const { data: adventures, error: adventuresError } = await client
    .from('adventures')
    .select('*')
    .in('id', adventureIds)
    .eq('is_published', true);
  if (adventuresError) {
    throw adventuresError;
  }
  const adventureById = new Map(adventures.map((row) => [row.id, toAdventure(row)]));
  const plannedAdventures = links.flatMap((link: TripAdventureRow) => {
    const adventure = adventureById.get(link.adventure_id);
    return adventure
      ? [
          {
            id: link.id,
            adventureId: link.adventure_id,
            plannedDate: link.planned_date,
            notes: link.notes,
            position: link.position,
            adventure,
          },
        ]
      : [];
  });

  return { trip: toTrip(tripRow), plannedAdventures };
}

export async function addAdventureToTrip(
  tripId: string,
  adventureId: string,
): Promise<void> {
  const client = requireSupabase();
  const { count, error: countError } = await client
    .from('trip_adventures')
    .select('id', { count: 'exact', head: true })
    .eq('trip_id', tripId);
  if (countError) {
    throw countError;
  }
  const { error } = await client.from('trip_adventures').insert({
    trip_id: tripId,
    adventure_id: adventureId,
    position: count ?? 0,
    notes: '',
    planned_date: null,
  });
  if (error) {
    throw error;
  }
}

export async function removeAdventureFromTrip(linkId: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('trip_adventures').delete().eq('id', linkId);
  if (error) {
    throw error;
  }
}

export async function deleteTrip(tripId: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('trips').delete().eq('id', tripId);
  if (error) {
    throw error;
  }
}
