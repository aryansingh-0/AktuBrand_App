import React from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { useTheme } from '../../context/ThemeContext';
import RollNumberInput from './RollNumberInput';
import PlaybackControls from './PlaybackControls';

interface StickyInputFooterProps {
  rollNo: string;
  onChange: (val: string) => void;
  isKeyboardVisible: boolean;
  animatedStyle: any;
  onSubmit: () => void;
  onClear: () => void;
  onFocus: () => void;
  onSkipBack: () => void;
  onSkipForward: () => void;
}

export default function StickyInputFooter({
  rollNo,
  isKeyboardVisible,
  animatedStyle,
  onChange,
  onSubmit,
  onClear,
  onFocus,
  onSkipBack,
  onSkipForward
}: StickyInputFooterProps) {
  const { colors } = useTheme();

  return (
    <Animated.View 
      style={[
        animatedStyle,
        { 
          position: 'absolute', 
          left: 0, 
          right: 0, 
          backgroundColor: isKeyboardVisible ? colors.surface : 'transparent',
          paddingHorizontal: 24,
          paddingTop: isKeyboardVisible ? 20 : 0,
          paddingBottom: isKeyboardVisible ? 20 : 0,
          borderTopWidth: isKeyboardVisible ? 1 : 0,
          borderTopColor: colors.border,
          zIndex: 10,
        }
      ]}
    >
      <RollNumberInput
        rollNo={rollNo} 
        onChange={onChange} 
        onSubmit={onSubmit}
        onClear={onClear}
        onFocus={onFocus}
      />
      
      <PlaybackControls
        onFetch={onSubmit} 
        onToggleHistory={() => {}} 
        showHistory={false}
        onSkipBack={onSkipBack}
        onSkipForward={onSkipForward}
      />
    </Animated.View>
  );
}
