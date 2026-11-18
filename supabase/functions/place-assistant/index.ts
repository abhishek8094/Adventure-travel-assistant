const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

type AIPlaceSuggestion = {
  title: string;
  description: string;
  activityType: string;
  difficulty: 'Easy' | 'Moderate' | 'Hard';
  durationMinutes: number | null;
  preparationNotes: string;
  safetyNotes: string;
};

type VerifiedPlace = {
  id: string;
  name: string;
  address: string;
  mapsUrl: string;
  category: string;
  rating: number | null;
  userRatingCount: number | null;
};

type SuggestionResult = {
  items: AIPlaceSuggestion[];
  warning?: string;
};

type PlacesResult = {
  items: VerifiedPlace[];
  warning?: string;
};

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

function boundedText(value: unknown, maxLength: number) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

function normalizeSuggestions(value: unknown): AIPlaceSuggestion[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.slice(0, 3).flatMap((entry): AIPlaceSuggestion[] => {
    if (!entry || typeof entry !== 'object') {
      return [];
    }
    const item = entry as Record<string, unknown>;
    const title = boundedText(item.title, 100);
    const description = boundedText(item.description, 500);
    const activityType = boundedText(item.activityType, 40);
    const difficulty = item.difficulty;
    const duration = item.durationMinutes;
    if (
      !title ||
      !description ||
      !activityType ||
      (difficulty !== 'Easy' && difficulty !== 'Moderate' && difficulty !== 'Hard')
    ) {
      return [];
    }

    return [{
      title,
      description,
      activityType,
      difficulty,
      durationMinutes: typeof duration === 'number' && duration > 0 ? Math.round(duration) : null,
      preparationNotes: boundedText(item.preparationNotes, 400),
      safetyNotes: boundedText(item.safetyNotes, 400),
    }];
  });
}

async function generateSuggestions(destination: string, interests: string): Promise<SuggestionResult> {
  const apiKey = Deno.env.get('OPENAI_API_KEY');
  if (!apiKey) {
    return { items: [], warning: 'AI suggestions are unavailable: configure OPENAI_API_KEY for the Edge Function.' };
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: Deno.env.get('OPENAI_MODEL') || 'gpt-4o-mini',
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content:
              'Create three concise outdoor adventure ideas as JSON with a "suggestions" array. Each item must include title, description, activityType, difficulty (Easy, Moderate, or Hard), durationMinutes (positive integer or null), preparationNotes, and safetyNotes. These are inspiration, not verified listings. Do not invent exact named trails, access status, opening hours, current conditions, or local facts. State general safety reminders and advise checking official local guidance.',
          },
          {
            role: 'user',
            content: `Destination: ${destination}\nInterests: ${interests || 'general outdoor adventures'}`,
          },
        ],
        max_tokens: 1100,
      }),
    });

    if (!response.ok) {
      console.error('OpenAI request failed with status', response.status);
      return { items: [], warning: `AI suggestions could not be loaded (OpenAI returned ${response.status}).` };
    }

    const payload = await response.json();
    const content = payload?.choices?.[0]?.message?.content;
    if (typeof content !== 'string') {
      return { items: [], warning: 'AI suggestions could not be read. Please try again.' };
    }
    const parsed: unknown = JSON.parse(content);
    const suggestions =
      parsed && typeof parsed === 'object'
        ? normalizeSuggestions((parsed as Record<string, unknown>).suggestions)
        : [];
    return suggestions.length
      ? { items: suggestions }
      : { items: [], warning: 'AI did not return usable suggestions. Please try again.' };
  } catch (cause) {
    console.error('OpenAI request failed', cause);
    return { items: [], warning: 'AI suggestions could not be loaded. Check your connection and try again.' };
  }
}

async function findVerifiedPlaces(destination: string, interests: string): Promise<PlacesResult> {
  const apiKey = Deno.env.get('GOOGLE_MAPS_API_KEY');
  if (!apiKey) {
    return { items: [], warning: 'Verified places are unavailable: configure GOOGLE_MAPS_API_KEY for the Edge Function.' };
  }

  try {
    const response = await fetch('https://places.googleapis.com/v1/places:searchText', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask':
          'places.id,places.displayName,places.formattedAddress,places.googleMapsUri,places.primaryTypeDisplayName,places.rating,places.userRatingCount',
      },
      body: JSON.stringify({
        textQuery: `${interests || 'outdoor adventure places'} in ${destination}`,
        maxResultCount: 6,
        languageCode: 'en',
      }),
    });

    if (!response.ok) {
      console.error('Google Places request failed with status', response.status);
      return { items: [], warning: `Verified places could not be loaded (Google Places returned ${response.status}).` };
    }

    const payload = await response.json();
    const places: unknown[] = Array.isArray(payload?.places) ? payload.places : [];
    const items = places.flatMap((entry): VerifiedPlace[] => {
      if (!entry || typeof entry !== 'object') {
        return [];
      }
      const place = entry as Record<string, unknown>;
      const displayName = place.displayName as Record<string, unknown> | undefined;
      const primaryType = place.primaryTypeDisplayName as Record<string, unknown> | undefined;
      const id = boundedText(place.id, 200);
      const name = boundedText(displayName?.text, 150);
      const address = boundedText(place.formattedAddress, 300);
      const mapsUrl = boundedText(place.googleMapsUri, 500);
      let isGoogleMapsUrl = false;
      try {
        const parsedUrl = new URL(mapsUrl);
        isGoogleMapsUrl =
          parsedUrl.protocol === 'https:' &&
          (parsedUrl.hostname === 'google.com' || parsedUrl.hostname.endsWith('.google.com'));
      } catch {
        isGoogleMapsUrl = false;
      }
      if (!id || !name || !address || !isGoogleMapsUrl) {
        return [];
      }
      return [{
        id,
        name,
        address,
        mapsUrl,
        category: boundedText(primaryType?.text, 80) || 'Outdoor place',
        rating: typeof place.rating === 'number' ? place.rating : null,
        userRatingCount: typeof place.userRatingCount === 'number' ? place.userRatingCount : null,
      }];
    });
    return { items };
  } catch (cause) {
    console.error('Google Places request failed', cause);
    return { items: [], warning: 'Verified places could not be loaded. Check your connection and try again.' };
  }
}

Deno.serve(async (request: Request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed.' }, 405);
  }

  const authorization = request.headers.get('authorization');
  const apiKey = request.headers.get('apikey');
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  if (!authorization || !apiKey || !supabaseUrl) {
    return jsonResponse({ error: 'Sign in and connect your Supabase project to continue.' }, 401);
  }

  try {
    const authResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: { apikey: apiKey, Authorization: authorization },
    });
    if (!authResponse.ok) {
      return jsonResponse({ error: 'Your session has expired. Sign in again to continue.' }, 401);
    }

    const body: unknown = await request.json();
    if (!body || typeof body !== 'object') {
      return jsonResponse({ error: 'Enter a destination to continue.' }, 400);
    }
    const input = body as Record<string, unknown>;
    const destination = boundedText(input.destination, 100);
    const interests = boundedText(input.interests, 300);
    if (!destination) {
      return jsonResponse({ error: 'Enter a destination to continue.' }, 400);
    }

    const [suggestions, places] = await Promise.all([
      generateSuggestions(destination, interests),
      findVerifiedPlaces(destination, interests),
    ]);
    const warnings = [suggestions.warning, places.warning].filter((warning): warning is string => Boolean(warning));
    return jsonResponse({
      aiSuggestions: suggestions.items,
      verifiedPlaces: places.items,
      warnings,
    });
  } catch (cause) {
    console.error('Place assistant request failed', cause);
    return jsonResponse({ error: 'Could not process this request. Please try again.' }, 500);
  }
});
