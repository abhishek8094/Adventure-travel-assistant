import { SAMPLE_ADVENTURES } from '@/data/adventures';

import { filterAdventures } from './adventure-filters';

describe('filterAdventures', () => {
  it('returns all adventures when no filters are selected', () => {
    expect(
      filterAdventures(SAMPLE_ADVENTURES, {
        query: '',
        activity: 'All',
        difficulty: 'All levels',
      }),
    ).toHaveLength(SAMPLE_ADVENTURES.length);
  });

  it('matches a destination without regard to case or surrounding whitespace', () => {
    const results = filterAdventures(SAMPLE_ADVENTURES, {
      query: '  BANFF ',
      activity: 'All',
      difficulty: 'All levels',
    });

    expect(results.map((adventure) => adventure.id)).toEqual([
      '00000000-0000-4000-8000-000000000001',
    ]);
  });

  it('matches activity and difficulty filters together', () => {
    const results = filterAdventures(SAMPLE_ADVENTURES, {
      query: '',
      activity: 'Hiking',
      difficulty: 'Easy',
    });

    expect(results.map((adventure) => adventure.title)).toEqual(['Forest waterfall wander']);
  });

  it('matches searchable descriptions and returns an empty list for no match', () => {
    const results = filterAdventures(SAMPLE_ADVENTURES, {
      query: 'old-growth',
      activity: 'All',
      difficulty: 'All levels',
    });
    const noResults = filterAdventures(SAMPLE_ADVENTURES, {
      query: 'moon base',
      activity: 'All',
      difficulty: 'All levels',
    });

    expect(results).toHaveLength(1);
    expect(noResults).toEqual([]);
  });
});
