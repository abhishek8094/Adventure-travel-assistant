import { fireEvent, render, screen } from '@testing-library/react-native';

import { AppearanceProvider } from '@/contexts/appearance-context';
import { PrimaryButton } from './adventure-ui';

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

describe('PrimaryButton', () => {
  it('renders its label and invokes its action when pressed', async () => {
    const onPress = jest.fn();
    await render(
      <AppearanceProvider>
        <PrimaryButton onPress={onPress}>Create a trip</PrimaryButton>
      </AppearanceProvider>,
    );

    await fireEvent.press(screen.getByRole('button', { name: 'Create a trip' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('does not invoke its action when disabled', async () => {
    const onPress = jest.fn();
    await render(
      <AppearanceProvider>
        <PrimaryButton onPress={onPress} disabled>
          Create a trip
        </PrimaryButton>
      </AppearanceProvider>,
    );

    await fireEvent.press(screen.getByRole('button', { name: 'Create a trip' }));

    expect(onPress).not.toHaveBeenCalled();
  });
});
