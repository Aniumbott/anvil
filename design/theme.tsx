import React, { createContext, useContext, useMemo, useState, useEffect } from 'react';
import { colorScheme as nwColorScheme } from 'nativewind';
import { palette, type ThemeName } from './tokens';

type ThemePreference = ThemeName | 'system';

type ThemeContextValue = {
  theme: ThemeName;
  preference: ThemePreference;
  setPreference: (p: ThemePreference) => void;
  colors: (typeof palette)[ThemeName];
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

/**
 * Anvil ThemeProvider.
 *
 * IMPORTANT: We force NativeWind's color scheme to match our resolved theme.
 * Without this, `dark:` utility classes activate based on the system scheme,
 * which mixes with our explicit theme state and makes the UI render two
 * themes at once (e.g. light tab bar over dark page background).
 *
 * Default preference is 'light' — matches the cream-paper mockup we picked.
 * User can toggle to 'dark' or 'system' from You → Settings → Theme.
 */
export function ThemeProvider({
  children,
  initialPreference = 'light',
}: {
  children: React.ReactNode;
  initialPreference?: ThemePreference;
}) {
  const [preference, setPreference] = useState<ThemePreference>(initialPreference);

  // Resolve "system" to a concrete theme by reading what NativeWind currently sees
  // (it auto-tracks system). For "light"/"dark" we ignore system.
  const resolved: ThemeName = useMemo(() => {
    if (preference === 'system') {
      return nwColorScheme.get() === 'dark' ? 'dark' : 'light';
    }
    return preference;
  }, [preference]);

  // Force NativeWind's perceived scheme. This is what makes `dark:` classes
  // fire / not fire predictably regardless of system preference.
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
    [resolved, preference],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}

export const useColors = () => useTheme().colors;
