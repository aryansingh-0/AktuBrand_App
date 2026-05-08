import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Animated, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface CelebrationModalProps {
  visible: boolean;
  email: string;
  scaleAnim: Animated.Value;
  opacityAnim: Animated.Value;
  onDismiss: (email: string) => void;
}

import { BlurView } from 'expo-blur';
import { useTheme } from '../../context/ThemeContext';

export default function CelebrationModal({
  visible,
  email,
  scaleAnim,
  opacityAnim,
  onDismiss,
}: CelebrationModalProps) {
  const { colors, theme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <Modal visible={visible} transparent animationType="none" statusBarTranslucent>
      <View style={{ flex: 1 }}>
        <BlurView
          intensity={60}
          tint={theme === 'dark' ? 'dark' : 'light'}
          style={StyleSheet.absoluteFill}
        />
        <View className={`absolute inset-0 ${theme === 'dark' ? 'bg-black/40' : 'bg-black/10'}`} />
        <View className="flex-1 justify-center items-center p-6">
          <Animated.View
            style={{ transform: [{ scale: scaleAnim }], opacity: opacityAnim, borderColor: colors.border }}
            className="w-full max-w-[400px] rounded-[32px] overflow-hidden border"
          >
            <LinearGradient colors={[colors.surface, colors.background]} className="p-8 items-center">
              <View
                style={{ backgroundColor: `${colors.primary}1a`, borderColor: `${colors.primary}33` }}
                className="w-20 h-20 rounded-full justify-center items-center mb-5 border"
              >
                <Ionicons name="gift" size={40} color={colors.primary} />
              </View>

              <Text style={{ color: colors.text }} className="text-3xl font-black tracking-tight">HURRAY!</Text>
              <Text style={{ color: colors.primary }} className="text-[10px] font-black tracking-[4px] mt-1">ACCOUNT VERIFIED</Text>

              <View
                style={{ backgroundColor: `${colors.primary}0d`, borderColor: `${colors.primary}1a` }}
                className="px-6 py-4 rounded-3xl my-6 items-center border"
              >
                <Ionicons name="sparkles" size={40} color={colors.primary} />
                <Text style={{ color: colors.primary }} className="text-[10px] font-black tracking-[2px] mt-2">PREMIUM READY</Text>
              </View>

              <Text style={{ color: colors.textMuted }} className="text-center text-[13px] leading-5 mb-8">
                Welcome to AKTU BRAND. Your account is now active. You can now access exam results and academic records instantly.
              </Text>

              <TouchableOpacity activeOpacity={0.8} className="w-full" onPress={() => onDismiss(email)}>
                <LinearGradient
                  colors={isDark ? ['#e85d04', '#d96923'] : ['#f97316', '#ea580c']}
                  className="flex-row items-center px-8 py-4 rounded-2xl w-full justify-center"
                >
                  <Text className="text-white font-black tracking-widest mr-3 uppercase">Login Now</Text>
                  <Ionicons name="arrow-forward" size={18} color="white" />
                </LinearGradient>
              </TouchableOpacity>
            </LinearGradient>
          </Animated.View>
        </View>
      </View>
    </Modal>
  );
}