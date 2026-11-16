import { createContext, useCallback, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react';

import { useAuth } from '@/contexts/auth-context';
import { getSavedAdventureIds, setAdventureSaved } from '@/lib/adventure-service';

type SavedAdventuresContextValue = {
  savedIds: string[];
  isLoading: boolean;
  error: string | null;
  toggleSaved: (adventureId: string) => Promise<void>;
};

const SavedAdventuresContext = createContext<SavedAdventuresContextValue | null>(null);

export function SavedAdventuresProvider({ children }: PropsWithChildren) {
  const { user, isConfigured } = useAuth();
  const [loadedIds, setLoadedIds] = useState<string[]>([]);
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!user || !isConfigured) {
      return () => {
        active = false;
      };
    }

    void getSavedAdventureIds(user.id)
      .then((ids) => {
        if (active) {
          setLoadedIds(ids);
          setLoadedUserId(user.id);
          setError(null);
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setLoadedIds([]);
          setLoadedUserId(user.id);
          setError(cause instanceof Error ? cause.message : 'Could not load your saved adventures.');
        }
      })

    return () => {
      active = false;
    };
  }, [isConfigured, user]);

  const savedIds = useMemo(
    () => (user?.id === loadedUserId ? loadedIds : []),
    [loadedIds, loadedUserId, user?.id],
  );
  const isCurrentUserLoading = Boolean(user && isConfigured && user.id !== loadedUserId);

  const toggleSaved = useCallback(
    async (adventureId: string) => {
      if (!user) {
        throw new Error('Sign in to save adventures.');
      }
      const isSaved = savedIds.includes(adventureId);
      await setAdventureSaved(user.id, adventureId, !isSaved);
      setLoadedIds((current) =>
        isSaved ? current.filter((id) => id !== adventureId) : [...current, adventureId],
      );
    },
    [savedIds, user],
  );

  const value = useMemo(
    () => ({ savedIds, isLoading: isCurrentUserLoading, error, toggleSaved }),
    [error, isCurrentUserLoading, savedIds, toggleSaved],
  );

  return <SavedAdventuresContext.Provider value={value}>{children}</SavedAdventuresContext.Provider>;
}

export function useSavedAdventures() {
  const context = useContext(SavedAdventuresContext);
  if (!context) {
    throw new Error('useSavedAdventures must be used inside SavedAdventuresProvider.');
  }
  return context;
}
