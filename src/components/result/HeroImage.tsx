import { LinearGradient } from 'expo-linear-gradient';
import { Animated, Dimensions, Image, View, StyleSheet } from 'react-native';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const HERO_HEIGHT = SCREEN_HEIGHT * 0.35;

interface HeroImageProps {
  animatedValue: Animated.Value; // We pass the keyboard anim here
  captcha?: React.ReactNode;
  showCaptcha?: boolean;
}

import { useTheme } from '../../context/ThemeContext';

export default function HeroImage({ animatedValue, captcha, showCaptcha }: HeroImageProps) {
  const { colors, theme } = useTheme();
  const isDark = theme === 'dark';

  // Interpolate: When keyboard is hidden (0), height is HERO_HEIGHT. 
  // When keyboard is visible (1), height shrinks.
  // If showCaptcha is true, we don't shrink all the way to 0.
  const height = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [HERO_HEIGHT, showCaptcha ? 150 : 0],
  });

  const opacity = animatedValue.interpolate({
    inputRange: [0, 0.8, 1],
    outputRange: [1, showCaptcha ? 1 : 0, showCaptcha ? 1 : 0],
  });

  const marginBottom = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [24, showCaptcha ? 16 : 0],
  });

  return (
    <Animated.View
      style={{
        height,
        opacity,
        marginBottom,
        width: '100%',
        borderRadius: 24,
        overflow: 'hidden',
        marginTop: 5,
        backgroundColor: colors.surface,
        shadowOpacity: isDark ? 0.2 : 0.1,
        shadowRadius: 24,
        elevation: 12,
        borderWidth: 1,
        borderColor: colors.border,
      }}
    >
      <Image
        source={require('../../../assets/customImage/result/result_hero.webp')}
        style={{ width: '100%', height: '100%', position: 'absolute' }}
        resizeMode="cover"
      />
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.85)']}
        style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '100%' }}
      />

      <Animated.View className="absolute bottom-5 left-5 right-5">
        {!showCaptcha ? (
          <>
            <Animated.Text className="text-3xl font-black text-white tracking-tighter">
              Check Results
            </Animated.Text>
            <Animated.Text className="text-[10px] font-black uppercase tracking-[4px] text-white/50 mb-2">
              Academic Portal
            </Animated.Text>
          </>
        ) : (
          <View style={{ width: '100%', alignItems: 'center' }}>
             <View className="mb-2 items-center">
                <Animated.Text className="text-lg font-black text-white tracking-tight">
                  Verification Required
                </Animated.Text>
                <Animated.Text className="text-[9px] font-bold uppercase tracking-[2px] text-white/60">
                  Please solve to access records
                </Animated.Text>
             </View>
             {captcha}
          </View>
        )}
      </Animated.View>
    </Animated.View>
  );
}