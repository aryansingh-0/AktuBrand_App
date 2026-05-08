import { LinearGradient } from 'expo-linear-gradient';
import { Animated, Dimensions, Image } from 'react-native';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const HERO_HEIGHT = SCREEN_HEIGHT * 0.35;

interface HeroImageProps {
  animatedValue: Animated.Value; // We pass the keyboard anim here
}

import { useTheme } from '../../context/ThemeContext';

export default function HeroImage({ animatedValue }: HeroImageProps) {
  const { colors, theme } = useTheme();
  const isDark = theme === 'dark';

  // Interpolate: When keyboard is hidden (0), height is 100%. 
  // When keyboard is visible (1), height shrinks to 0.
  const height = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [HERO_HEIGHT, 0],
  });

  const opacity = animatedValue.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 0, 0],
  });

  const marginBottom = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [24, 0],
  });

  return (
    <Animated.View
      style={{
        height,
        opacity,
        marginBottom,
        width: '100%',
        borderRadius: 28,
        overflow: 'hidden',
        marginTop: 16,
        backgroundColor: colors.surface,
        shadowOpacity: isDark ? 0.15 : 0.1,
        shadowRadius: 24,
        elevation: 12,
        borderWidth: 1,
        borderColor: colors.border,
      }}
    >
      <Image
        source={require('../../../assets/customImage/result/result_hero.webp')}
        style={{ width: '100%', height: '100%' }}
        resizeMode="cover"
      />
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.8)']}
        style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '100%' }}
      />

      <Animated.View className="absolute bottom-8 left-8">
        <Animated.Text className="text-[10px] font-black uppercase tracking-[4px] text-white/50 mb-2">
          Academic Portal
        </Animated.Text>
        <Animated.Text className="text-3xl font-black text-white tracking-tighter">
          Check Results
        </Animated.Text>
      </Animated.View>


    </Animated.View>
  );
}