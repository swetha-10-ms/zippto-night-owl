import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type ThemeMode = 'dark' | 'light';

export interface ChartThemeTokens {
  gridStroke: string;
  zeroStroke: string;
  axisTick: { fill: string; fontSize: number; fontFamily: string };
  tooltipStyle: React.CSSProperties;
  tooltipLabelStyle: React.CSSProperties;
  colors: {
    gain: string;
    accent: string;
    loss: string;
    neutral: string;
    muted: string;
  };
}

interface ThemeContextValue {
  theme: ThemeMode;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  chartTheme: ChartThemeTokens;
}

const STORAGE_KEY = 'zippto-theme';

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark';
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
      return 'light';
    }
  } catch {
    // ignore storage access errors
  }
  return 'dark';
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>(getInitialTheme);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // ignore storage access errors
    }
  }, [theme]);

  const chartTheme = useMemo<ChartThemeTokens>(() => {
    const isDark = theme === 'dark';
    return {
      gridStroke: isDark ? '#403244' : '#DFD6C8',
      zeroStroke: isDark ? '#88788B' : '#8F828B',
      axisTick: {
        fill: isDark ? '#C1B5BD' : '#625765',
        fontSize: 11,
        fontFamily: '"DM Sans", system-ui, sans-serif',
      },
      tooltipStyle: {
        backgroundColor: isDark ? '#1C1622' : '#FFFCF5',
        border: `1px solid ${isDark ? '#5E4C62' : '#C2B6A6'}`,
        borderRadius: '10px',
        color: isDark ? '#F2EBDD' : '#302637',
        fontSize: '12px',
        fontFamily: '"JetBrains Mono", ui-monospace, monospace',
        padding: '10px 13px',
        boxShadow: isDark
          ? '0 12px 32px rgba(14, 9, 18, 0.55)'
          : '0 10px 28px rgba(48, 38, 55, 0.14)',
      },
      tooltipLabelStyle: {
        color: isDark ? '#F2EBDD' : '#302637',
        fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
        fontWeight: 600,
        marginBottom: '6px',
      },
      colors: {
        gain: isDark ? '#B7C9A8' : '#536B57',
        accent: isDark ? '#E6A36B' : '#B87548',
        loss: isDark ? '#D87968' : '#B95F55',
        neutral: isDark ? '#A99AB7' : '#88748F',
        muted: isDark ? '#766779' : '#A99E96',
      },
    };
  }, [theme]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      setTheme: setThemeState,
      toggleTheme: () => setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark')),
      chartTheme,
    }),
    [theme, chartTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
