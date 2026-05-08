import React, { ReactNode } from 'react';
import { View, ViewStyle, StyleProp } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

interface CardProps {
  children: ReactNode;
  className?: string;
  style?: StyleProp<ViewStyle>;
}

export default function Card({ children, className = '', style }: CardProps) {
  const { colors } = useTheme();
  return (
    <View 
      className={`rounded-xl p-4 shadow-md ${className}`}
      style={[{ backgroundColor: colors.surface }, style]}
    >
      {children}
    </View>
  );
}
