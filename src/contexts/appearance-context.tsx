import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';
import { useColorScheme } from 'react-native';

export type AppearanceMode = 'system' | 'light' | 'dark';
export type ColorScheme = 'light' | 'dark';

const APPEARANCE_STORAGE_KEY = 'adventure-appearance-mode';

const palettes = {
  light: {
    background: '#F6F4ED',
    surface: '#FFFFFF',
    surfaceRaised: '#FFFFFF',
    text: '#183B32',
    primary: '#235A49',
    primaryText: '#FFFFFF',
    accent: '#D7EDB5',
    accentText: '#183B32',
    muted: '#747C72',
    border: '#E4E7DC',
    subtle: '#ECEEE5',
    subtleText: '#536155',
    warning: '#F1EAE0',
    warningText: '#795B49',
    danger: '#A44339',
    dangerSurface: '#F8EBE8',
    successSurface: '#E6F1E4',
    imageFallback: '#A8C7A0',
  },
  dark: {
    background: '#111914',
    surface: '#1C2720',
    surfaceRaised: '#243329',
    text: '#F0F4E9',
    primary: '#B3D2A7',
    primaryText: '#15271D',
    accent: '#C7E6A1',
    accentText: '#183B32',
    muted: '#A6B2A5',
    border: '#344438',
    subtle: '#26332A',
    subtleText: '#CBD6C8',
    warning: '#352D25',
    warningText: '#E2C7A9',
    danger: '#F0A69B',
    dangerSurface: '#3A2927',
    successSurface: '#26382A',
    imageFallback: '#526B51',
  },
} as const;

type AppearanceContextValue = {
  mode: AppearanceMode;
  scheme: ColorScheme;
  colors: (typeof palettes)[ColorScheme];
  setMode: (mode: AppearanceMode) => Promise<void>;
  loadError: string | null;
};

const AppearanceContext = createContext<AppearanceContextValue | null>(null);

function isAppearanceMode(value: string | null): value is AppearanceMode {
  return value === 'system' || value === 'light' || value === 'dark';
}

export function AppearanceProvider({ children }: PropsWithChildren) {
  const systemScheme = useColorScheme();
  const [mode, setModeState] = useState<AppearanceMode>('system');
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void AsyncStorage.getItem(APPEARANCE_STORAGE_KEY)
      .then((storedMode) => {
        if (active && isAppearanceMode(storedMode)) {
          setModeState(storedMode);
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setLoadError(
            error instanceof Error ? error.message : 'Could not load appearance preference.',
          );
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const setMode = useCallback(async (nextMode: AppearanceMode) => {
    try {
      await AsyncStorage.setItem(APPEARANCE_STORAGE_KEY, nextMode);
      setModeState(nextMode);
      setLoadError(null);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Could not save appearance preference.';
      setLoadError(message);
      throw new Error(message);
    }
  }, []);

  const scheme: ColorScheme =
    mode === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : mode;

  const value = useMemo(
    () => ({ mode, scheme, colors: palettes[scheme], setMode, loadError }),
    [loadError, mode, scheme, setMode],
  );

  return <AppearanceContext.Provider value={value}>{children}</AppearanceContext.Provider>;
}

export function useAppearance() {
  const context = useContext(AppearanceContext);
  if (!context) {
    throw new Error('useAppearance must be used inside AppearanceProvider.');
  }
  return context;
}

export { palettes };
