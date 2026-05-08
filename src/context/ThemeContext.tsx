import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Theme = 'dark' | 'light';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  colors: typeof DarkColors;
}

const DarkColors = {
  background: '#100c08',
  surface: '#1c1712', // Slightly lighter than background
  surfaceLight: 'rgba(255, 255, 255, 0.08)',
  text: '#f4f0ec',
  textMuted: '#94a3b8',
  primary: '#d96923',
  border: 'rgba(255, 255, 255, 0.12)', // More visible border
  card: '#1c1712',
  error: '#ef4444',
  success: '#10b981',
};

const LightColors = {
  background: '#f1f5f9', // More distinct from white surface
  surface: '#ffffff',
  surfaceLight: 'rgba(0, 0, 0, 0.05)',
  text: '#0f172a',
  textMuted: '#64748b',
  primary: '#d96923',
  border: 'rgba(0, 0, 0, 0.1)', // More visible border
  card: '#ffffff',
  error: '#dc2626',
  success: '#059669',
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<Theme>('dark');

  useEffect(() => {
    loadTheme();
  }, []);

  const loadTheme = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem('user_theme');
      if (savedTheme) setTheme(savedTheme as Theme);
    } catch (e) {
      console.error('Failed to load theme', e);
    }
  };

  // ✅ Stable function reference
  const toggleTheme = useCallback(async () => {
    setTheme(prev => {
      const newTheme = prev === 'dark' ? 'light' : 'dark';
      AsyncStorage.setItem('user_theme', newTheme).catch(e =>
        console.error('Failed to save theme', e)
      );
      return newTheme;
    });
  }, []);

  const colors = theme === 'dark' ? DarkColors : LightColors;

  // ✅ Memoized value — only changes when theme actually toggles
  const value = useMemo(
    () => ({ theme, toggleTheme, colors }),
    [theme, toggleTheme, colors]
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within a ThemeProvider');
  return context;
};

