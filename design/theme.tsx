import React, { createContext, useContext, useMemo, useState, useEffect } from 'react';
import { Appearance, useColorScheme } from 'react-native';
import { palette, type ThemeName } from './tokens';

type ThemePreference = ThemeName | 'system';

type ThemeContextValue = {
  theme: ThemeName;
  preference: ThemePreference;
  setPreference: (p: ThemePreference) => void;
  colors: (typeof palette)[ThemeName];
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({
  children,
  initialPreference = 'light',
}: {
  children: React.ReactNode;
  initialPreference?: ThemePreference;
}) {
  const systemScheme = useColorScheme();
  const [preference, setPreference] = useState<ThemePreference>(initialPreference);

  const resolved: ThemeName = useMemo(() => {
    if (preference === 'system') return systemScheme === 'dark' ? 'dark' : 'light';
    return preference;
  }, [preference, systemScheme]);

  useEffect(() => {
    // Keep system color scheme listener active for "system" preference
    const sub = Appearance.addChangeListener(() => {});
    return () => sub.remove();
  }, []);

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

/**
 * Returns the tailwind class set for the current theme's variant of a role.
 * Light uses plain tokens (bg, fg, accent); dark uses d-* prefixed tokens.
 * Pattern: `cls('bg', 'bg')` → `'bg-bg dark:bg-d-bg'`
 */
export function themeClass(role: 'bg' | 'fg' | 'accent' | 'border' | 'muted-fg' | 'surface') {
  return `${roleToClass(role, 'light')} dark:${roleToClass(role, 'dark')}`;
}

function roleToClass(role: string, theme: ThemeName) {
  const prefix = theme === 'dark' ? 'd-' : '';
  if (role === 'bg') return `bg-${prefix}bg`;
  if (role === 'surface') return `bg-${prefix}surface`;
  if (role === 'fg') return `text-${prefix}fg`;
  if (role === 'accent') return `text-${prefix}accent`;
  if (role === 'border') return `border-${prefix}border`;
  if (role === 'muted-fg') return `text-${prefix}muted-fg`;
  return '';
}

export const useColors = () => useTheme().colors;
