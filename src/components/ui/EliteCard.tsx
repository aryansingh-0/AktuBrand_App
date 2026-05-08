import React, { ReactNode } from 'react';
import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../context/ThemeContext';

interface EliteCardProps {
  children: ReactNode;
  className?: string;
}

export default function EliteCard({ children, className = "" }: EliteCardProps) {
  const { colors, theme } = useTheme();

  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderColor: colors.border,
        shadowColor: theme === 'dark' ? '#000000' : colors.primary,
        shadowOpacity: theme === 'dark' ? 0.3 : 0.1,
      }}
      className={`rounded-3xl border overflow-hidden shadow-2xl ${className}`}
    >
      <LinearGradient
        colors={theme === 'dark'
          ? ['rgba(255, 255, 255, 0.05)', 'transparent']
          : ['rgba(0, 0, 0, 0.02)', 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ padding: 24 }}
      >
        {children}
      </LinearGradient>
    </View>
  );
}
