import { SAMPLE_ADVENTURES } from '@/data/adventures';

import type { Adventure } from './adventure-types';
import type { AdventureRow } from './database.types';
import { supabase } from './supabase';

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

export async function getAdventures(): Promise<Adventure[]> {
  if (!supabase) {
    return SAMPLE_ADVENTURES;
  }

  const { data, error } = await supabase
    .from('adventures')
    .select('*')
    .eq('is_published', true)
    .order('title');
  if (error) {
    throw error;
  }
  return data.map(toAdventure);
}

export async function getAdventure(id: string): Promise<Adventure | null> {
  if (!supabase) {
    return SAMPLE_ADVENTURES.find((adventure) => adventure.id === id) ?? null;
  }

  const { data, error } = await supabase
    .from('adventures')
    .select('*')
    .eq('id', id)
    .eq('is_published', true)
    .maybeSingle();
  if (error) {
    throw error;
  }
  return data ? toAdventure(data) : null;
}

export async function getSavedAdventureIds(userId: string): Promise<string[]> {
  if (!supabase) {
    throw new Error('Connect a Supabase project to use saved adventures.');
  }

  const { data, error } = await supabase
    .from('saved_adventures')
    .select('adventure_id')
    .eq('user_id', userId);
  if (error) {
    throw error;
  }
  return data.map((row) => row.adventure_id);
}

export async function setAdventureSaved(
  userId: string,
  adventureId: string,
  isSaved: boolean,
): Promise<void> {
  if (!supabase) {
    throw new Error('Connect a Supabase project to save adventures.');
  }

  const result = isSaved
    ? await supabase
        .from('saved_adventures')
        .insert({ user_id: userId, adventure_id: adventureId })
    : await supabase
        .from('saved_adventures')
        .delete()
        .eq('user_id', userId)
        .eq('adventure_id', adventureId);
  if (result.error) {
    throw result.error;
  }
}
