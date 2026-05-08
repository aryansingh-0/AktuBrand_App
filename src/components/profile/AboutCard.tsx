import { LinearGradient } from 'expo-linear-gradient';
import { Linking, Text, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

export default function AboutCard() {
  const { colors } = useTheme();
  const { user } = useAuth();

  return (
    <View className="px-8">


      <View className="mt-10 items-center opacity-30 pb-10">
        <Text style={{ color: colors.primary }} className="text-[8px] font-black tracking-[4px]">AKTU BRAND - PREMIUM SERIES</Text>
        <Text style={{ color: colors.textMuted }} className="text-[8px] font-bold mt-1">PRODUCTION ELITE BUILD</Text>
      </View>
    </View>
  );
}
