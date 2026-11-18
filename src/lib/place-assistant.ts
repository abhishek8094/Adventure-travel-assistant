import {
  FunctionsFetchError,
  FunctionsHttpError,
  FunctionsRelayError,
} from '@supabase/supabase-js';

import { supabase } from './supabase';

export type AIPlaceSuggestion = {
  title: string;
  description: string;
  activityType: string;
  difficulty: 'Easy' | 'Moderate' | 'Hard';
  durationMinutes: number | null;
  preparationNotes: string;
  safetyNotes: string;
};

export type VerifiedPlace = {
  id: string;
  name: string;
  address: string;
  mapsUrl: `https://${string}`;
  category: string;
  rating: number | null;
  userRatingCount: number | null;
};

export type PlaceAssistantResponse = {
  aiSuggestions: AIPlaceSuggestion[];
  verifiedPlaces: VerifiedPlace[];
  warnings: string[];
};

function isVerifiedPlace(value: unknown): value is VerifiedPlace {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const place = value as Record<string, unknown>;
  return (
    typeof place.id === 'string' &&
    typeof place.name === 'string' &&
    typeof place.address === 'string' &&
    typeof place.mapsUrl === 'string' &&
    place.mapsUrl.startsWith('https://') &&
    typeof place.category === 'string' &&
    (typeof place.rating === 'number' || place.rating === null) &&
    (typeof place.userRatingCount === 'number' || place.userRatingCount === null)
  );
}

async function getInvocationErrorMessage(error: Error) {
  if (error instanceof FunctionsFetchError) {
    const cause = error.context;
    const details = cause instanceof Error ? ` (${cause.message})` : '';
    return `Could not reach the Supabase Edge Function. Check your connection, confirm the Supabase URL in .env, and deploy the place-assistant function.${details}`;
  }

  if (error instanceof FunctionsRelayError) {
    return 'Supabase could not reach the place-assistant function. Confirm it is deployed, then check its Edge Function logs.';
  }

  if (error instanceof FunctionsHttpError && error.context instanceof Response) {
    const response = error.context;
    let detail = '';
    try {
      const body: unknown = await response.clone().json();
      if (body && typeof body === 'object') {
        const record = body as Record<string, unknown>;
        const message = record.error ?? record.message;
        if (typeof message === 'string') {
          detail = ` ${message}`;
        }
      }
    } catch {
      detail = '';
    }
    return `The place-assistant function returned HTTP ${response.status}.${detail}`;
  }

  return error.message || 'Could not load place suggestions.';
}

export async function getPlaceSuggestions(destination: string, interests: string) {
  if (!supabase) {
    throw new Error('Connect your Supabase project before using AI place suggestions.');
  }

  const { data, error } = await supabase.functions.invoke<PlaceAssistantResponse>('place-assistant', {
    body: { destination: destination.trim(), interests: interests.trim() },
  });

  if (error) {
    throw new Error(await getInvocationErrorMessage(error));
  }
  if (
    !data ||
    !Array.isArray(data.aiSuggestions) ||
    !Array.isArray(data.verifiedPlaces) ||
    !Array.isArray(data.warnings) ||
    !data.verifiedPlaces.every(isVerifiedPlace)
  ) {
    throw new Error('The place assistant returned an invalid response. Please try again.');
  }

  return data;
}
