import { LinearGradient } from 'expo-linear-gradient';
import { Dimensions, Text, View } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { useTheme } from '../../context/ThemeContext';
import ImageView from '../ui/ImageView';

interface GreetingSectionProps {
  userName: string;
}

export default function GreetingSection({ userName }: GreetingSectionProps) {
  const { colors } = useTheme();
  const ImageHeight = Dimensions.get('window').height * 0.45;

  return (
    <View className="px-6 sm:px-12">


      <Animated.View entering={FadeInRight.duration(1000).delay(600)} className="rounded-[22px] overflow-hidden relative mt-4">
        <ImageView height={ImageHeight} source={require('../../../assets/customImage/dashboard.webp')} />
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.8)']}
          style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '60%' }}
        />
        <View className="absolute bottom-5 left-5 right-10">
          <Text 
            className="text-4xl text-white tracking-tighter mb-2" 
            numberOfLines={1} 
            ellipsizeMode="tail"
          >
            HELLO, <Text className="font-black">{userName.toUpperCase()}</Text>
          </Text>
          <Text className="text-[10px] font-black uppercase tracking-[4px] text-white/50">
            YOUR ACADEMIC PORTAL
          </Text>
        </View>
      </Animated.View>

      {/* <Animated.View entering={FadeInDown.duration(800).delay(200)}>
        <Text className="text-[10px] font-black uppercase tracking-[4px] mb-3 opacity-40" style={{ color: colors.textMuted }}>
          Personal Concierge
        </Text>
        <Text className="text-sm font-medium leading-6 opacity-70" style={{ color: colors.text }}>
          Welcome back to the elite academic hub. Access premium resources, results, and repository data instantly.
        </Text>
      </Animated.View> */}
    </View>
  );
}
