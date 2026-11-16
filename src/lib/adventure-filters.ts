import type { Adventure, Difficulty } from './adventure-types';

export type AdventureFilters = {
  query: string;
  activity: string;
  difficulty: 'All levels' | Difficulty;
};

export function filterAdventures(
  adventures: Adventure[],
  { query, activity, difficulty }: AdventureFilters,
): Adventure[] {
  const needle = query.trim().toLocaleLowerCase();

  return adventures.filter((adventure) => {
    const matchesQuery =
      !needle ||
      [adventure.title, adventure.destination, adventure.activityType, adventure.description].some(
        (value) => value.toLocaleLowerCase().includes(needle),
      );
    const matchesActivity = activity === 'All' || adventure.activityType === activity;
    const matchesDifficulty =
      difficulty === 'All levels' || adventure.difficulty === difficulty;

    return matchesQuery && matchesActivity && matchesDifficulty;
  });
}
