# Adventure Travel Assistant

## Product vision

Build a mobile-first adventure travel assistant that helps people discover
outdoor activities, plan trips, and keep useful trip information together.
The app should make it easier to go from “I want an adventure” to a practical,
saved plan.

The initial product is for individual travelers. Keep the first release focused
on trip discovery and planning; social features, bookings, and live tracking can
be considered later.

## Inspiration

The linked video is titled
[React Native Tutorial | Build Full Stack React Native App using Cursor AI, Expo
| Full Course](https://youtu.be/ERHqeU9zzp8). Use it as a learning reference for
an Expo and backend-driven app, not as a specification for this product.

## MVP experience

1. A visitor can browse adventure ideas without creating an account.
2. They can search or filter ideas by destination, activity, difficulty, and
   approximate duration.
3. An idea detail page shows a description, location, difficulty, duration,
   preparation notes, and safety considerations.
4. A signed-in traveler can save ideas and create a trip with dates, destination,
   and a short description.
5. A traveler can add saved ideas to a trip and view the trip plan later.
6. A signed-in traveler can request AI-generated adventure inspiration and
   search verified place listings for a destination.
7. Empty, loading, offline, and error states explain what is happening and offer
   a useful next action.

The first release does not provide emergency response, guarantee trail
conditions, book activities, or replace local expert and official safety
guidance.

## Core screens

- **Discover**: featured ideas, search, filters, and activity categories.
- **Adventure detail**: activity information, practical preparation, safety
  notes, and save action.
- **Saved**: a traveler's saved ideas.
- **Trips**: trip list and trip creation.
- **Trip detail**: dates, destination, notes, and planned adventures.
- **Account**: sign-in, profile basics, and sign-out.
- **AI places**: destination-based AI inspiration plus Google Places listings.

Use Expo Router for navigation. Keep route screens in `src/app/` and reusable
components, data access, and domain logic outside it.

## Proposed implementation

- **Mobile app**: Expo, React Native, TypeScript, and Expo Router, extending the
  existing project rather than replacing its starter setup all at once.
- **Backend**: Supabase Auth and Postgres for account and trip data.
- **AI place discovery**: OpenAI and Google Places API called only from a
  JWT-protected Supabase Edge Function; provider keys remain server-side.
- **Adventure content**: start with a small, curated dataset. Decide whether it
  is bundled seed data or Supabase-managed content before implementation.
- **Images**: use Supabase Storage only if the app needs user- or
  administrator-managed images; otherwise begin with known image URLs or local
  assets.
- **Configuration**: keep the Supabase project URL and publishable client key in
  app configuration/environment variables. Never put a Supabase service-role
  key in the mobile app.

Confirm package versions and current Expo/Supabase setup instructions when
implementation begins. Do not add a backend client or other dependencies until
the app configuration and platform requirements have been checked.

## Supabase data model

Use UUID primary keys and `created_at` timestamps. Add `updated_at` where
records are editable.

### `profiles`

- `id`: UUID primary key and foreign key to `auth.users.id`
- `display_name`: optional text
- `created_at`, `updated_at`

For the MVP, use Supabase Auth metadata for the display name; the profile table
is reserved for future profile features. If profile rows are added later, create
them through a validated server-side flow or a database trigger. Do not trust a
client-supplied user ID.

### `adventures`

- `id`: UUID primary key
- `title`, `description`
- `destination`, `activity_type`
- `difficulty`: a constrained value such as `easy`, `moderate`, or `hard`
- `duration_minutes`: optional positive integer
- `preparation_notes`, `safety_notes`
- `image_url`: optional text
- `is_published`: boolean
- `created_at`, `updated_at`

Adventure records are public read-only content for the MVP. Restrict changes to
trusted administrative tooling or server-side access.

### `trips`

- `id`: UUID primary key
- `user_id`: foreign key to `auth.users.id`
- `name`, `destination`
- `start_date`, `end_date`: optional dates; validate that the end is not before
  the start
- `notes`: optional text
- `created_at`, `updated_at`

### `trip_adventures`

- `id`: UUID primary key
- `trip_id`: foreign key to `trips.id`
- `adventure_id`: foreign key to `adventures.id`
- `planned_date`, `notes`: optional
- `position`: integer for display order
- `created_at`
- Unique constraint on `(trip_id, adventure_id)` unless repeat activities become
  a supported use case.

### `saved_adventures`

- `user_id`: foreign key to `auth.users.id`
- `adventure_id`: foreign key to `adventures.id`
- `created_at`
- Composite primary key on `(user_id, adventure_id)`

## Access control and privacy

Enable Row Level Security (RLS) on every user-owned table.

- A user may select, insert, update, and delete only their own profile, trips,
  and saved adventures.
- A user may manage `trip_adventures` only when the linked trip belongs to them.
- Authenticated and unauthenticated users may read only published adventures.
- Validate ownership and foreign-key relationships in database policies; UI
  checks are not authorization.
- Keep secrets and privileged operations on a trusted server or Supabase Edge
  Function. Do not ship service-role credentials to iOS, Android, or web clients.
- Collect only profile and trip data needed for the product. Provide account
  deletion and explain what data is stored before public launch.

## Build phases

### Phase 1 — Foundation

- Replace starter-screen copy with the Adventure Travel Assistant experience.
- Agree on the adventure content source and seed the first curated entries.
- Set up Supabase development project, environment configuration, migrations,
  and RLS.

### Phase 2 — Discover

- Build Discover and adventure detail screens.
- Add search and practical filters.
- Include clear loading, empty, and recoverable error states.

### Phase 3 — Accounts and saved ideas

- Add Supabase Auth using the selected sign-in methods.
- Add save/unsave behavior and the Saved screen.
- Verify RLS with at least two separate test users.

### Phase 4 — Trip planning

- Add trip create, read, update, and delete flows.
- Add and remove adventures on a trip and preserve their order.
- Validate dates and ownership at the data boundary.

### Phase 5 — Quality and release readiness

- Test the main flows on iOS, Android, and web where supported.
- Test signed-out behavior, permission boundaries, network failures, and empty
  data.
- Review accessibility, privacy disclosures, and safety wording.
- Add offline caching only after the required behavior and stale-data handling
  are defined.

## Initial acceptance criteria

- Signed-out users can browse published adventure content.
- A signed-in user can save an adventure and create a trip.
- A signed-in user can add a saved adventure to a trip and see it after
  restarting the app.
- A user cannot read or modify another user's trips, saved items, or profile,
  including by calling Supabase directly.
- Invalid trip dates and invalid trip/adventure relationships are rejected.
- The app communicates loading, no-results, network, and permission errors
  without silently presenting incomplete data as success.

## Open product decisions

- Which launch destinations and activity types should be included?
- Who curates adventure content, and how will updates be published?
- Which authentication methods are needed for the first release?
- Should trip planning work offline in the MVP?
- AI place discovery uses OpenAI for general inspiration and Google Places for
  real-world listings. AI output is not authoritative; users must verify
  access, conditions, and safety details with official local sources.
