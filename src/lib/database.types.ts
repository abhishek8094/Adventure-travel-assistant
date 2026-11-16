import type { Difficulty } from './adventure-types';

export type AdventureRow = {
  id: string;
  title: string;
  description: string;
  destination: string;
  activity_type: string;
  difficulty: Difficulty;
  duration_minutes: number | null;
  preparation_notes: string;
  safety_notes: string;
  image_url: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

export type TripRow = {
  id: string;
  user_id: string;
  name: string;
  destination: string;
  start_date: string | null;
  end_date: string | null;
  notes: string;
  created_at: string;
  updated_at: string;
};

export type TripAdventureRow = {
  id: string;
  trip_id: string;
  adventure_id: string;
  planned_date: string | null;
  notes: string;
  position: number;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      adventures: {
        Row: AdventureRow;
        Insert: Omit<AdventureRow, 'created_at' | 'updated_at'> &
          Partial<Pick<AdventureRow, 'created_at' | 'updated_at'>>;
        Update: Partial<AdventureRow>;
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          display_name: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          display_name?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          display_name?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      trips: {
        Row: TripRow;
        Insert: Omit<TripRow, 'id' | 'created_at' | 'updated_at'> &
          Partial<Pick<TripRow, 'id' | 'created_at' | 'updated_at'>>;
        Update: Partial<Omit<TripRow, 'id' | 'user_id' | 'created_at'>>;
        Relationships: [];
      };
      trip_adventures: {
        Row: TripAdventureRow;
        Insert: Omit<TripAdventureRow, 'id' | 'created_at'> &
          Partial<Pick<TripAdventureRow, 'id' | 'created_at'>>;
        Update: Partial<Omit<TripAdventureRow, 'id' | 'trip_id' | 'created_at'>>;
        Relationships: [];
      };
      saved_adventures: {
        Row: {
          user_id: string;
          adventure_id: string;
          created_at: string;
        };
        Insert: {
          user_id: string;
          adventure_id: string;
          created_at?: string;
        };
        Update: Partial<{
          user_id: string;
          adventure_id: string;
          created_at: string;
        }>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      difficulty: Difficulty;
    };
    CompositeTypes: Record<string, never>;
  };
};
