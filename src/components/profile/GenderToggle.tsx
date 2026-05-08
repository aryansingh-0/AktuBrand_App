import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { useTheme } from '../../context/ThemeContext';

interface GenderToggleProps {
  gender: 'boy' | 'girl';
  onToggle: () => void;
}

export default function GenderToggle({ gender, onToggle }: GenderToggleProps) {
  const { colors } = useTheme();
  const isBoy = gender === 'boy';

  const slideStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: withSpring(isBoy ? 0 : 36, { damping: 15, stiffness: 120 }) }],
  }));

  return (
    <View
      className="w-[76px] h-10 rounded-full p-1 relative flex-row items-center border"
      style={{ backgroundColor: colors.surfaceLight, borderColor: colors.border }}
    >
      {/* Animated Background Selector */}
      <Animated.View
        className="absolute w-8 h-8 rounded-full shadow-sm"
        style={[
          slideStyle,
          { backgroundColor: colors.primary, left: 4 }
        ]}
      />

      {/* Boy Icon */}
      <View className="flex-1 items-center justify-center z-10">
        <Ionicons 
          name="man" 
          size={16} 
          color={isBoy ? '#ffffff' : colors.textMuted} 
        />
      </View>

      {/* Girl Icon */}
      <View className="flex-1 items-center justify-center z-10">
        <Ionicons 
          name="woman" 
          size={16} 
          color={!isBoy ? '#ffffff' : colors.textMuted} 
        />
      </View>
    </View>
  );
}
