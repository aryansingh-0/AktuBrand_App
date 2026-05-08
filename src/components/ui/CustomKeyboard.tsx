import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import {
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming
} from 'react-native-reanimated';

import { useTheme } from '../../context/ThemeContext';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
export const KEYBOARD_HEIGHT = 380; // Approximate height

interface CustomKeyboardProps {
  visible: boolean;
  onPress: (key: string) => void;
  onDelete: () => void;
  onDone: () => void;
  bottomOffset?: number;
}

export default function CustomKeyboard({ visible, onPress, onDelete, onDone, bottomOffset = 0 }: CustomKeyboardProps) {
  const { colors, theme } = useTheme();
  const translateY = useSharedValue(KEYBOARD_HEIGHT);

  useEffect(() => {
    translateY.value = withTiming(visible ? 0 : KEYBOARD_HEIGHT, {
      duration: 250,
      easing: Easing.out(Easing.cubic),
    });
  }, [visible]);

  const panGesture = Gesture.Pan()
    .activeOffsetY(10)
    .onUpdate((event) => {
      if (event.translationY > 0) {
        translateY.value = event.translationY;
      }
    })
    .onEnd((event) => {
      if (event.translationY > 100 || event.velocityY > 500) {
        translateY.value = withTiming(KEYBOARD_HEIGHT, {
          duration: 250,
          easing: Easing.out(Easing.cubic)
        }, (finished) => {
          if (finished) runOnJS(onDone)();
        });
      } else {
        translateY.value = withTiming(0, {
          duration: 250,
          easing: Easing.out(Easing.cubic)
        });
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: interpolate(
      translateY.value,
      [0, KEYBOARD_HEIGHT],
      [1, 0.5],
      Extrapolation.CLAMP
    )
  }));

  const renderKey = (key: string) => (
    <TouchableOpacity
      key={key}
      onPress={() => onPress(key)}
      activeOpacity={0.7}
      style={{ backgroundColor: colors.surfaceLight, borderColor: colors.border }}
      className="w-[30%] h-14 items-center justify-center border rounded-xl m-1"
    >
      <Text style={{ color: colors.text }} className="text-2xl font-bold">{key}</Text>
    </TouchableOpacity>
  );

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View
        style={[
          styles.container,
          animatedStyle,
          { 
            backgroundColor: colors.surface, 
            borderTopColor: colors.border,
            bottom: bottomOffset 
          }
        ]}
        className="absolute left-0 right-0 pt-4 px-4 pb-8 border-t rounded-t-3xl"
      >
        <View className="items-center mb-6 py-2">
          <View style={{ backgroundColor: colors.textMuted, opacity: 0.2 }} className="w-12 h-1.5 rounded-full" />
        </View>

        <View className="flex-row flex-wrap justify-center">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(renderKey)}

          <TouchableOpacity
            onPress={onDelete}
            style={{ backgroundColor: colors.surfaceLight, borderColor: colors.border }}
            className="w-[30%] h-14 items-center justify-center border rounded-xl m-1"
          >
            <Ionicons name="backspace-outline" size={28} color={colors.text} />
          </TouchableOpacity>

          {renderKey('0')}

          <TouchableOpacity
            onPress={onDone}
            style={{ backgroundColor: colors.primary }}
            className="w-[30%] h-14 items-center justify-center rounded-xl m-1 shadow-lg"
          >
            <Ionicons name="checkmark-sharp" size={28} color="#fff" />
          </TouchableOpacity>
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 20,
    zIndex: 1000,
  }
});