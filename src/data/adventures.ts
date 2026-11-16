import type { Adventure } from '@/lib/adventure-types';

export const SAMPLE_ADVENTURES: Adventure[] = [
  {
    id: '00000000-0000-4000-8000-000000000001',
    title: 'The alpine sunrise trail',
    description:
      'Follow a quiet ridge above the valley and reach a wide-open viewpoint just as the first light hits the peaks.',
    destination: 'Banff, Canada',
    activityType: 'Hiking',
    difficulty: 'Moderate',
    durationMinutes: 240,
    preparationNotes:
      'Bring a warm layer, water, snacks, and a headlamp for the early start. Check the local trail report before leaving.',
    safetyNotes:
      'Mountain weather changes quickly. Stay on marked trails and turn back if visibility or conditions deteriorate.',
    imageUrl:
      'https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=1400&q=85',
  },
  {
    id: '00000000-0000-4000-8000-000000000002',
    title: 'Kayak the quiet fjord',
    description:
      'Paddle beneath steep green cliffs, pause along a sheltered shore, and take in the scale of the fjord from the water.',
    destination: 'Milford Sound, New Zealand',
    activityType: 'Kayaking',
    difficulty: 'Easy',
    durationMinutes: 180,
    preparationNotes:
      'Wear quick-dry layers and sun protection. Use a licensed local guide if you are new to sea kayaking.',
    safetyNotes:
      'Fjord conditions can change fast. Follow the operator’s briefing and do not paddle beyond your experience.',
    imageUrl:
      'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=85',
  },
  {
    id: '00000000-0000-4000-8000-000000000003',
    title: 'Forest waterfall wander',
    description:
      'A shaded path winds through old-growth forest to a tumbling waterfall and a peaceful picnic spot.',
    destination: 'Olympic National Park, USA',
    activityType: 'Hiking',
    difficulty: 'Easy',
    durationMinutes: 150,
    preparationNotes:
      'Wear shoes with good grip and pack a light rain shell. Leave no trace and pack out all rubbish.',
    safetyNotes:
      'Wet roots and rocks are slippery. Keep a safe distance from the water’s edge and check park notices.',
    imageUrl:
      'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1400&q=85',
  },
  {
    id: '00000000-0000-4000-8000-000000000004',
    title: 'Desert canyon by starlight',
    description:
      'Walk a sandy canyon trail in the cool evening air, then settle in for a sky full of stars.',
    destination: 'Moab, Utah',
    activityType: 'Camping',
    difficulty: 'Moderate',
    durationMinutes: 300,
    preparationNotes:
      'Carry more water than you expect to need, a reliable light, and warm layers for after sunset.',
    safetyNotes:
      'Avoid narrow canyons when rain is forecast because flash floods can occur. Check official alerts.',
    imageUrl:
      'https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=1400&q=85',
  },
  {
    id: '00000000-0000-4000-8000-000000000005',
    title: 'Coastal cliffs and hidden coves',
    description:
      'Trace a windswept coastal path above turquoise water, with time to explore quiet coves along the way.',
    destination: 'Big Sur, California',
    activityType: 'Hiking',
    difficulty: 'Hard',
    durationMinutes: 360,
    preparationNotes:
      'Pack water, a windproof layer, sun protection, and food. Confirm trail and access status before driving out.',
    safetyNotes:
      'Cliff edges can be unstable. Stay behind barriers, use marked paths, and avoid entering closed areas.',
    imageUrl:
      'https://images.unsplash.com/photo-1473116763249-2faaef81ccda?auto=format&fit=crop&w=1400&q=85',
  },
  {
    id: '00000000-0000-4000-8000-000000000006',
    title: 'A quiet day on the water',
    description:
      'Spend an unhurried morning paddling a calm alpine lake, with mountain reflections all around.',
    destination: 'Lake Bled, Slovenia',
    activityType: 'Kayaking',
    difficulty: 'Easy',
    durationMinutes: 120,
    preparationNotes:
      'Bring water, sun protection, and a dry bag for essentials. Check local rental and access information.',
    safetyNotes:
      'Wear a properly fitted life jacket and follow local boating rules. Stay close to shore in changing weather.',
    imageUrl:
      'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1400&q=85',
  },
];
