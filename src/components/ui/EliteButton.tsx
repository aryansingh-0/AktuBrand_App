import React, { ElementType } from 'react';
import { ActivityIndicator, GestureResponderEvent, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../context/ThemeContext';

interface EliteButtonProps {
  onPress: (event: GestureResponderEvent) => void;
  title: string;
  loading?: boolean;
  disabled?: boolean;
  icon?: ElementType;
  variant?: 'primary' | 'secondary';
  className?: string;
}

export default function EliteButton({
  onPress,
  title,
  loading = false,
  disabled = false,
  icon: IconComponent,
  variant = 'primary',
  className = ''
}: EliteButtonProps) {
  const { theme, colors } = useTheme();
  const isPrimary = variant === 'primary';
  const isDark = theme === 'dark';

  const primaryColors: [string, string] = isDark ? ['#f4f0ec', '#e2e8f0'] : ['#1e293b', '#0f172a'];
  const secondaryColors: [string, string] = isDark ? ['rgba(255,255,255,0.05)', 'rgba(255,255,255,0.02)'] : ['rgba(0,0,0,0.03)', 'rgba(0,0,0,0.01)'];

  const getTextColor = () => {
    if (isPrimary) return isDark ? '#100c08' : '#ffffff';
    return colors.text;
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={loading || disabled}
      activeOpacity={0.8}
      className={`${className || 'w-full'} h-14 rounded-2xl overflow-hidden ${disabled ? 'opacity-50' : ''} ${!isPrimary ? 'border' : ''}`}
      style={{ borderColor: colors.border }}
    >
      <LinearGradient
        colors={isPrimary ? primaryColors : secondaryColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        className="flex-1 flex-row items-center justify-center px-6"
      >
        {loading ? (
          <ActivityIndicator size="small" color={getTextColor()} />
        ) : (
          <>
            <Text 
              className="font-black text-sm tracking-[2px]"
              style={{ color: getTextColor() }}
            >
              {title.toUpperCase()}
            </Text>
            {IconComponent && (
              <View style={{ marginLeft: 8 }}>
                <IconComponent size={20} color={getTextColor()} />
              </View>
            )}
          </>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
}
