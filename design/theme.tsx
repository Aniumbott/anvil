import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { colorScheme as nwColorScheme } from 'nativewind';
import { palette, type ThemeName } from './tokens';

type ThemePreference = ThemeName | 'system';

type ThemeContextValue = {
  /** The concrete theme being rendered right now ('light' | 'dark'). */
  theme: ThemeName;
  /** The user's stored preference ('light' | 'dark' | 'system'). */
  preference: ThemePreference;
  /** Updates preference, persists it, and re-syncs the resolved theme. */
  setPreference: (p: ThemePreference) => void;
  /** Direct access to the resolved palette for inline `style` props. */
  colors: (typeof palette)[ThemeName];
};

const ThemeContext = createContext<ThemeContextValue | null>(null);
const STORAGE_KEY = 'anvil.theme.preference';

/**
 * Anvil ThemeProvider.
 *
 * Behavior:
 * - Preference is `light` | `dark` | `system`. Default = `light`.
 * - When preference is `system`, the resolved theme follows the OS color scheme
 *   (and live-updates if the user toggles their system theme).
 * - Resolved theme is force-set on NativeWind so `dark:` utility classes
 *   match the user's stored preference (not the OS), preventing the earlier
 *   "light tab bar over dark page" blending.
 * - Preference is persisted across launches via AsyncStorage.
 */
export function ThemeProvider({
  children,
  initialPreference = 'light',
}: {
  children: React.ReactNode;
  initialPreference?: ThemePreference;
}) {
  const systemScheme = useColorScheme(); // 'light' | 'dark' | null

  const [preference, setPreferenceState] = useState<ThemePreference>(initialPreference);

  // Hydrate stored preference on mount (after first paint to avoid flash).
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => {
        if (stored === 'light' || stored === 'dark' || stored === 'system') {
          setPreferenceState(stored);
        }
      })
      .catch(() => {
        /* storage unavailable — fall back to initialPreference */
      });
  }, []);

  const setPreference = useCallback((p: ThemePreference) => {
    setPreferenceState(p);
    AsyncStorage.setItem(STORAGE_KEY, p).catch(() => {});
  }, []);

  // Resolve to concrete theme. When preference === 'system', track the OS scheme.
  const resolved: ThemeName = useMemo(() => {
    if (preference === 'system') return systemScheme === 'dark' ? 'dark' : 'light';
    return preference;
  }, [preference, systemScheme]);

  // Drive NativeWind explicitly. Requires `darkMode: 'class'` in tailwind.config.js.
  useEffect(() => {
    nwColorScheme.set(resolved);
  }, [resolved]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme: resolved,
      preference,
      setPreference,
      colors: palette[resolved],
    }),
    [resolved, preference, setPreference],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}

export const useColors = () => useTheme().colors;

/** Used by the settings screen to render the theme picker. */
export const THEME_OPTIONS: ReadonlyArray<{ value: ThemePreference; label: string }> = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
];
