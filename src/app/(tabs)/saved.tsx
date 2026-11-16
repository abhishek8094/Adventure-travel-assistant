import { router } from 'expo-router';
import { useEffect, useState } from 'react';

import {
  AdventureCard,
  AppScreen,
  BrandHeader,
  EmptyState,
  LoadingState,
  Notice,
  PageHeading,
  PrimaryButton,
} from '@/components/adventure-ui';
import { useAuth } from '@/contexts/auth-context';
import { useSavedAdventures } from '@/contexts/saved-adventures-context';
import { getAdventures } from '@/lib/adventure-service';
import type { Adventure } from '@/lib/adventure-types';

export default function SavedScreen() {
  const { user, isLoading: isAuthLoading, isConfigured } = useAuth();
  const { savedIds, isLoading: isSavedLoading, error: savedError } = useSavedAdventures();
  const [adventures, setAdventures] = useState<Adventure[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void getAdventures()
      .then((items) => {
        if (active) {
          setAdventures(items);
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : 'Could not load adventures.');
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const savedAdventures = adventures.filter((adventure) => savedIds.includes(adventure.id));

  return (
    <AppScreen>
      <BrandHeader />
      <PageHeading
        eyebrow="Your field notes"
        title="Saved"
        subtitle="Keep the places you want to come back to close."
      />

      {!isConfigured ? (
        <>
          <Notice>Connect your Supabase project to create an account and sync your saved list.</Notice>
          <PrimaryButton onPress={() => router.push('/account')}>Set up your account</PrimaryButton>
          <EmptyState title="Your next favourite, saved" body="Browse adventures and come back to your shortlist whenever you need it." />
        </>
      ) : isAuthLoading || isSavedLoading || isLoading ? (
        <LoadingState label="Gathering your saved adventures…" />
      ) : !user ? (
        <EmptyState
          title="Make room for a plan"
          body="Sign in to save adventures and keep your shortlist available on your devices."
          action={<PrimaryButton onPress={() => router.push('/account')}>Sign in or create an account</PrimaryButton>}
        />
      ) : error || savedError ? (
        <Notice tone="error">{error ?? savedError}</Notice>
      ) : savedAdventures.length === 0 ? (
        <EmptyState
          title="Your list is still wild"
          body="Save a few adventures as you browse and they’ll show up here."
          action={<PrimaryButton onPress={() => router.push('/explore')}>Find an adventure</PrimaryButton>}
        />
      ) : (
        savedAdventures.map((adventure) => <AdventureCard key={adventure.id} adventure={adventure} />)
      )}
    </AppScreen>
  );
}
