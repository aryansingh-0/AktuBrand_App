import { LinearGradient } from 'expo-linear-gradient';
import { Image, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, withTiming } from 'react-native-reanimated';

const BRAND_IMAGE = require('../../../assets/login_hero.jpg');

interface AuthHeroProps {
  height: number;
  title: string;
  subtitle?: string;
  compactMode?: boolean;
}

import { useTheme } from '../../context/ThemeContext';

export default function AuthHero({ height, title, subtitle, compactMode = false }: AuthHeroProps) {
  const { colors, theme } = useTheme();
  const isDark = theme === 'dark';

  const animatedStyle = useAnimatedStyle(() => ({
    height: withTiming(height, {
      duration: 600,
      easing: Easing.out(Easing.exp)
    })
  }));

  const imageOpacityStyle = useAnimatedStyle(() => ({
    opacity: withTiming(compactMode ? 0 : 1, { duration: 400 })
  }));

  return (
    <Animated.View style={[{ height }, animatedStyle]} className="w-full relative rounded-b-[32px] overflow-hidden">
      <Animated.View style={[{ flex: 1 }, imageOpacityStyle]}>
        <Image source={BRAND_IMAGE} className="w-full h-full" resizeMode="cover" />
      </Animated.View>

      {compactMode && (
        <View style={StyleSheet.absoluteFill} className="items-center justify-center">
          <LinearGradient
            colors={[`${colors.primary}20`, 'transparent']}
            style={{ width: 250, height: 250, borderRadius: 125, position: 'absolute', top: -100, right: -50 }}
          />
          <LinearGradient
            colors={['transparent', `${colors.primary}10`]}
            style={{ width: 200, height: 200, borderRadius: 100, position: 'absolute', bottom: -50, left: -40 }}
          />
        </View>
      )}

      <LinearGradient
        colors={['transparent', isDark ? 'rgba(0,0,0,0.8)' : 'rgba(255,255,255,0.5)', colors.background]}
        locations={[0.4, 0.75, 1]}
        className="absolute inset-0 justify-end px-10 pb-8"
      >
        <View className="mb-2">
          <Text style={{ color: colors.primary }} className="text-[10px] font-black uppercase tracking-[5px] mb-2">AKTU BRAND</Text>
          <Text style={{ color: colors.text }} className="text-4xl font-black tracking-tighter leading-none">{title}</Text>
          {subtitle && (
            <Text style={{ color: colors.textMuted }} className="text-[11px] font-bold mt-2 opacity-80 uppercase tracking-widest">{subtitle}</Text>
          )}
        </View>
      </LinearGradient>
    </Animated.View>
  );
}
