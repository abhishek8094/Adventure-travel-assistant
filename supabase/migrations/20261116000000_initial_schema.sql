create type public.difficulty as enum ('Easy', 'Moderate', 'Hard');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.adventures (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  destination text not null,
  activity_type text not null,
  difficulty public.difficulty not null,
  duration_minutes integer check (duration_minutes is null or duration_minutes > 0),
  preparation_notes text not null default '',
  safety_notes text not null default '',
  image_url text,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.trips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  destination text not null check (length(trim(destination)) > 0),
  start_date date,
  end_date date,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint trips_date_order check (
    start_date is null or end_date is null or end_date >= start_date
  )
);

create table public.trip_adventures (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  adventure_id uuid not null references public.adventures (id) on delete restrict,
  planned_date date,
  notes text not null default '',
  position integer not null default 0 check (position >= 0),
  created_at timestamptz not null default now(),
  constraint trip_adventures_unique unique (trip_id, adventure_id)
);

create table public.saved_adventures (
  user_id uuid not null references auth.users (id) on delete cascade,
  adventure_id uuid not null references public.adventures (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, adventure_id)
);

alter table public.profiles enable row level security;
alter table public.adventures enable row level security;
alter table public.trips enable row level security;
alter table public.trip_adventures enable row level security;
alter table public.saved_adventures enable row level security;

create policy "Profiles are readable by their owner"
on public.profiles for select
to authenticated
using ((select auth.uid()) = id);

create policy "Profiles can be created by their owner"
on public.profiles for insert
to authenticated
with check ((select auth.uid()) = id);

create policy "Profiles can be updated by their owner"
on public.profiles for update
to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

create policy "Published adventures are public"
on public.adventures for select
to anon, authenticated
using (is_published);

create policy "Trips are manageable by their owner"
on public.trips for all
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Trip adventures are readable by their trip owner"
on public.trip_adventures for select
to authenticated
using (
  exists (
    select 1
    from public.trips
    where trips.id = trip_adventures.trip_id
      and trips.user_id = (select auth.uid())
  )
);

create policy "Trip owners can add published adventures"
on public.trip_adventures for insert
to authenticated
with check (
  exists (
    select 1
    from public.trips
    where trips.id = trip_adventures.trip_id
      and trips.user_id = (select auth.uid())
  )
  and exists (
    select 1
    from public.adventures
    where adventures.id = trip_adventures.adventure_id
      and adventures.is_published
  )
);

create policy "Trip owners can update their planned adventures"
on public.trip_adventures for update
to authenticated
using (
  exists (
    select 1
    from public.trips
    where trips.id = trip_adventures.trip_id
      and trips.user_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1
    from public.trips
    where trips.id = trip_adventures.trip_id
      and trips.user_id = (select auth.uid())
  )
);

create policy "Trip owners can remove their planned adventures"
on public.trip_adventures for delete
to authenticated
using (
  exists (
    select 1
    from public.trips
    where trips.id = trip_adventures.trip_id
      and trips.user_id = (select auth.uid())
  )
);

create policy "Saved adventures are readable by their owner"
on public.saved_adventures for select
to authenticated
using ((select auth.uid()) = user_id);

create policy "Users can save published adventures"
on public.saved_adventures for insert
to authenticated
with check (
  (select auth.uid()) = user_id
  and exists (
    select 1
    from public.adventures
    where adventures.id = saved_adventures.adventure_id
      and adventures.is_published
  )
);

create policy "Users can remove their saved adventures"
on public.saved_adventures for delete
to authenticated
using ((select auth.uid()) = user_id);

insert into public.adventures (
  id, title, description, destination, activity_type, difficulty,
  duration_minutes, preparation_notes, safety_notes, image_url, is_published
) values
(
  '00000000-0000-4000-8000-000000000001',
  'The alpine sunrise trail',
  'Follow a quiet ridge above the valley and reach a wide-open viewpoint just as the first light hits the peaks.',
  'Banff, Canada', 'Hiking', 'Moderate', 240,
  'Bring a warm layer, water, snacks, and a headlamp for the early start. Check the local trail report before leaving.',
  'Mountain weather changes quickly. Stay on marked trails and turn back if visibility or conditions deteriorate.',
  'https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=1400&q=85', true
),
(
  '00000000-0000-4000-8000-000000000002',
  'Kayak the quiet fjord',
  'Paddle beneath steep green cliffs, pause along a sheltered shore, and take in the scale of the fjord from the water.',
  'Milford Sound, New Zealand', 'Kayaking', 'Easy', 180,
  'Wear quick-dry layers and sun protection. Use a licensed local guide if you are new to sea kayaking.',
  'Fjord conditions can change fast. Follow the operator’s briefing and do not paddle beyond your experience.',
  'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=85', true
),
(
  '00000000-0000-4000-8000-000000000003',
  'Forest waterfall wander',
  'A shaded path winds through old-growth forest to a tumbling waterfall and a peaceful picnic spot.',
  'Olympic National Park, USA', 'Hiking', 'Easy', 150,
  'Wear shoes with good grip and pack a light rain shell. Leave no trace and pack out all rubbish.',
  'Wet roots and rocks are slippery. Keep a safe distance from the water’s edge and check park notices.',
  'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1400&q=85', true
),
(
  '00000000-0000-4000-8000-000000000004',
  'Desert canyon by starlight',
  'Walk a sandy canyon trail in the cool evening air, then settle in for a sky full of stars.',
  'Moab, Utah', 'Camping', 'Moderate', 300,
  'Carry more water than you expect to need, a reliable light, and warm layers for after sunset.',
  'Avoid narrow canyons when rain is forecast because flash floods can occur. Check official alerts.',
  'https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=1400&q=85', true
),
(
  '00000000-0000-4000-8000-000000000005',
  'Coastal cliffs and hidden coves',
  'Trace a windswept coastal path above turquoise water, with time to explore quiet coves along the way.',
  'Big Sur, California', 'Hiking', 'Hard', 360,
  'Pack water, a windproof layer, sun protection, and food. Confirm trail and access status before driving out.',
  'Cliff edges can be unstable. Stay behind barriers, use marked paths, and avoid entering closed areas.',
  'https://images.unsplash.com/photo-1473116763249-2faaef81ccda?auto=format&fit=crop&w=1400&q=85', true
),
(
  '00000000-0000-4000-8000-000000000006',
  'A quiet day on the water',
  'Spend an unhurried morning paddling a calm alpine lake, with mountain reflections all around.',
  'Lake Bled, Slovenia', 'Kayaking', 'Easy', 120,
  'Bring water, sun protection, and a dry bag for essentials. Check local rental and access information.',
  'Wear a properly fitted life jacket and follow local boating rules. Stay close to shore in changing weather.',
  'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1400&q=85', true
);
