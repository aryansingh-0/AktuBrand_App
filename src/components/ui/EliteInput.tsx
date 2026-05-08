import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  KeyboardTypeOptions,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { useTheme } from '../../context/ThemeContext';

// ─── Custom Premium Input Composition ───────────────────────────────

interface EliteInputProps {
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  icon?: keyof typeof Ionicons.glyphMap;
  secureTextEntry?: boolean;
  keyboardType?: KeyboardTypeOptions;
  maxLength?: number;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  returnKeyType?: 'done' | 'go' | 'next' | 'search' | 'send';
  onSubmitEditing?: () => void;
  isPassword?: boolean;
  editable?: boolean;
}

export default function EliteInput({
  placeholder,
  value,
  onChangeText,
  icon,
  secureTextEntry = false,
  keyboardType = 'default',
  maxLength,
  autoCapitalize = 'none',
  returnKeyType,
  onSubmitEditing,
  isPassword = false,
  editable = true,
}: EliteInputProps) {
  const { colors } = useTheme();
  const [showPassword, setShowPassword] = useState(false);
  const focusProgress = useSharedValue(0);

  // 💡 Capture colors into constants to ensure Reanimated can capture them in worklets
  const primaryColor = colors.primary;
  const borderColor = colors.border;
  const surfaceLightColor = colors.surfaceLight;

  const isActuallySecure = isPassword ? !showPassword : secureTextEntry;

  const animatedContainerStyle = useAnimatedStyle(() => ({
    borderColor: focusProgress.value === 1
      ? primaryColor
      : borderColor,
    backgroundColor: surfaceLightColor,
  }));

  const handleFocus = () => {
    focusProgress.value = withTiming(1, { duration: 200 });
  };

  const handleBlur = () => {
    focusProgress.value = withTiming(0, { duration: 200 });
  };

  // Derive icon color from focus state (non-animated, simple toggle)
  const [isFocused, setIsFocused] = useState(false);

  return (
    <Animated.View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          borderRadius: 16,
          paddingHorizontal: 16,
          height: 56,
          borderWidth: 1.5,
        },
        animatedContainerStyle,
      ]}
    >
      {/* ── Leading Icon Slot ── */}
      {icon && (
        <Animated.View style={{ marginRight: 12, opacity: isFocused ? 1 : 0.6 }}>
          <Ionicons
            name={icon}
            size={20}
            color={isFocused ? colors.primary : colors.textMuted}
          />
        </Animated.View>
      )}

      {/* ── Input Field ── */}
      <TextInput
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        placeholderTextColor={colors.textMuted}
        secureTextEntry={isActuallySecure}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        maxLength={maxLength}
        returnKeyType={returnKeyType}
        onSubmitEditing={onSubmitEditing}
        editable={editable}
        onFocus={() => { handleFocus(); setIsFocused(true); }}
        onBlur={() => { handleBlur(); setIsFocused(false); }}
        style={{
          flex: 1,
          color: colors.text,
          fontWeight: '600',
          fontSize: 15,
          height: '100%',
          letterSpacing: isActuallySecure && value.length > 0 ? 4 : 0.3,
        }}
      />

      {/* ── Trailing Password Toggle Slot ── */}
      {isPassword && (
        <TouchableOpacity
          onPress={() => setShowPassword(!showPassword)}
          activeOpacity={0.6}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          style={{
            marginLeft: 8,
            padding: 6,
            borderRadius: 8,
            backgroundColor: showPassword ? `${colors.primary}20` : 'transparent',
          }}
        >
          <Ionicons
            name={showPassword ? 'eye-off-outline' : 'eye-outline'}
            size={20}
            color={showPassword ? colors.primary : colors.textMuted}
          />
        </TouchableOpacity>
      )}
    </Animated.View>
  );
}