export type Difficulty = 'Easy' | 'Moderate' | 'Hard';

export type Adventure = {
  id: string;
  title: string;
  description: string;
  destination: string;
  activityType: string;
  difficulty: Difficulty;
  durationMinutes: number | null;
  preparationNotes: string;
  safetyNotes: string;
  imageUrl: string | null;
};

export type Trip = {
  id: string;
  userId: string;
  name: string;
  destination: string;
  startDate: string | null;
  endDate: string | null;
  notes: string;
  createdAt: string;
};

export type PlannedAdventure = {
  id: string;
  adventureId: string;
  plannedDate: string | null;
  notes: string;
  position: number;
  adventure: Adventure;
};
