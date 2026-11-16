import { fireEvent, render, screen } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Text } from 'react-native';

import { AppearanceProvider, useAppearance } from './appearance-context';
import { AppearanceSelector } from '@/components/adventure-ui';

jest.mock('@/contexts/auth-context', () => ({
  useAuth: () => ({ user: null, isConfigured: false }),
}));

jest.mock('@/contexts/saved-adventures-context', () => ({
  useSavedAdventures: () => ({
    savedIds: [],
    isLoading: false,
    toggleSaved: jest.fn(),
  }),
}));

function AppearanceSummary() {
  const { mode, scheme } = useAppearance();
  return <Text>{`${mode}:${scheme}`}</Text>;
}

describe('appearance preference', () => {
  it('updates and persists the selected color mode', async () => {
    await render(
      <AppearanceProvider>
        <AppearanceSelector />
        <AppearanceSummary />
      </AppearanceProvider>,
    );

    await fireEvent.press(screen.getByRole('button', { name: 'Dark' }));

    expect(screen.getByText('dark:dark')).toBeTruthy();
    expect(AsyncStorage.setItem).toHaveBeenCalledWith('adventure-appearance-mode', 'dark');
  });
});
