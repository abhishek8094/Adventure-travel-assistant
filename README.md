# Wild Roam — Adventure Travel Assistant

A mobile-first Expo app for discovering outdoor adventures and planning trips.
It uses Expo Router and Supabase Auth/Postgres. Browse works with bundled sample
adventures before Supabase is configured; accounts, saved items, and trips
require a Supabase project.

## Get started

1. Install dependencies:

   ```sh
   npm install
   ```

2. Create a Supabase project at [supabase.com](https://supabase.com/).
3. In the Supabase dashboard, open **SQL Editor**, paste and run
   [`supabase/migrations/20261116000000_initial_schema.sql`](./supabase/migrations/20261116000000_initial_schema.sql).
   This creates the tables, sample adventures, and row-level security policies.
4. Copy `.env.example` to `.env` and set your project URL and publishable key.
   Find these in your Supabase project's API settings.
5. Restart Expo so it picks up the environment variables:

   ```sh
   npx expo start
   ```

6. Open the app and create an account from the **Account** tab. If email
   confirmation is enabled in Supabase Auth, confirm the email before signing
   in.

Never put a Supabase `service_role` key in the app. A publishable key is
designed for client use; row-level security is what protects user data.

## Features

- Discover and search published adventures by destination, activity, and
  difficulty.
- View preparation and general safety notes on adventure details.
- Create an account with email and password.
- Save adventures and create trips associated with your account.
- Add/remove adventures on a trip and delete a trip.
- Get AI-generated adventure inspiration and discover real outdoor locations
  with Google Places.
- Choose light, dark, or system appearance from the **Account** tab.
- Use the custom Wild Roam app icon, favicon, and animated launch screen.
- Enforce account ownership in Supabase row-level security.

The profile table is reserved for future profile features; this MVP uses
Supabase Auth user metadata for the display name. `updated_at` values are set
when records are created; automatic timestamp updates can be added later with
database triggers or explicit updates.

The sample content is illustrative, not a live trail report. It does not
provide emergency response, guarantee conditions, book activities, or replace
official local guidance.

## Supabase configuration

The app reads these public client variables:

```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
```

`.env` is ignored by git. Do not commit credentials. When configuration is
missing, the app continues to show bundled sample adventures and displays a
setup prompt for account-only features.

## AI place discovery

The **Find places with AI** action in Explore requires a signed-in user and a
deployed Supabase Edge Function. It returns AI-generated inspiration and
real-world listings from Google Places; AI ideas are not verified trail
listings or live safety reports.

1. Enable the Google Places API (New) for a Google Cloud project and create a
   restricted API key. Enable OpenAI API access and create an API key.
2. Authenticate and link the Supabase CLI to your project, then set the
   provider keys as server-side secrets and deploy the function:

   ```sh
   supabase secrets set OPENAI_API_KEY=your-openai-key GOOGLE_MAPS_API_KEY=your-google-places-key
   supabase functions deploy place-assistant
   ```

   `OPENAI_MODEL` is optional and defaults to `gpt-4o-mini`. Never add either
   provider key to the mobile app or an `EXPO_PUBLIC_` variable. The function
   requires a valid Supabase user session and returns a warning if one provider
   is unavailable.

## Development checks

```sh
npm run lint
npm test
npm run test:watch
npx tsc --noEmit
```

Jest uses the Expo SDK-matched `jest-expo` preset. The initial test suite covers
adventure search/filter behavior, trip date validation, and the shared primary
button interaction.

## Project structure

- `src/app/`: Expo Router screens and routes.
- `src/components/`: reusable UI and tab navigation.
- `src/contexts/`: authentication and saved-adventure state.
- `src/data/`: bundled sample adventures for browsing without a backend.
- `src/lib/`: Supabase client, types, and data services.
- `supabase/migrations/`: database schema, seed content, and RLS policies.
- [`Adventure.md`](./Adventure.md): product vision, MVP scope, data model, and
  acceptance criteria.

## Inspiration

The project takes general Expo/full-stack inspiration from
[React Native Tutorial | Build Full Stack React Native App using Cursor AI,
Expo | Full Course](https://youtu.be/ERHqeU9zzp8). The tutorial is a learning
reference, not the product specification.
