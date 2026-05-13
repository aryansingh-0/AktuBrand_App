import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';
import { Linking, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useHeader } from '../context/HeaderContext';
import { useTheme } from '../context/ThemeContext';
import BackgroundGlows from '../components/ui/BackgroundGlows';

const ABOUT_ITEMS = [
  {
    icon: 'shield-checkmark-outline',
    title: 'OFFICIAL PLATFORM BUILD',
    description: 'This platform is architected by DigitalBuilder to ensure a premium, secure, and student-focused experience. Every aspect is designed for stability.'
  },
  {
    icon: 'code-working-outline',
    title: 'TRANSPARENCY & SAFETY',
    description: 'To provide you with accurate academic records, we utilize secure, encrypted integrations that fetch results directly from university sources.'
  },
  {
    icon: 'flash-outline',
    title: 'MISSION STATEMENT',
    description: 'Our mission is to provide AKTU students with the most seamless and secure experience possible, bridging the gap between students and data.'
  },
  {
    icon: 'lock-closed-outline',
    title: 'END-TO-END SECURITY',
    description: 'Every request is processed through secure channels. We do not maintain a permanent database of your academic performance on our servers.'
  }
];

export default function ContactDevScreen() {
  const { colors, theme } = useTheme();
  const { setHeaderConfig } = useHeader();
  const isDark = theme === 'dark';

  useFocusEffect(useCallback(() => {
    setHeaderConfig({ title: 'ABOUT DEVELOPER', isResultView: false, showBack: true });
  }, []));

  return (
    <View className="flex-1" style={{ backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 60 }} showsVerticalScrollIndicator={false}>
        {/* ✨ Global Background Light Effects */}
        <BackgroundGlows />

        <View className="mb-8 mt-4">
          <Text style={{ color: colors.primary }} className="text-xs font-black tracking-[3px] uppercase mb-2">DigitalBuilder Elite</Text>
          <Text style={{ color: colors.text }} className="text-2xl font-black tracking-wide">Developer Profile.</Text>
        </View>

        {ABOUT_ITEMS.map((item, index) => (
          <View
            key={index}
            style={{ 
              backgroundColor: colors.surface, 
              borderColor: colors.border,
              shadowColor: colors.primary,
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: isDark ? 0.05 : 0.02,
              shadowRadius: 8,
              elevation: 2,
            }}
            className="mb-6 p-6 rounded-[32px] border"
          >
            <View className="flex-row items-center mb-4">
              <View
                style={{ backgroundColor: isDark ? `${colors.primary}20` : `${colors.primary}10`, borderColor: `${colors.primary}30` }}
                className="w-10 h-10 rounded-2xl justify-center items-center mr-4 border"
              >
                <Ionicons name={item.icon as any} size={18} color={colors.primary} />
              </View>
              <Text style={{ color: colors.text }} className="flex-1 font-black uppercase text-[10px] tracking-[1.5px]">{item.title}</Text>
            </View>
            <Text style={{ color: colors.textMuted }} className="text-xs leading-6">{item.description}</Text>
          </View>
        ))}

        <View
          style={{ 
            backgroundColor: colors.surface, 
            borderColor: colors.border,
            shadowColor: colors.primary,
            shadowOffset: { width: 0, height: 10 },
            shadowOpacity: isDark ? 0.2 : 0.1,
            shadowRadius: 20,
            elevation: 10,
          }}
          className="mt-8 p-10 rounded-[48px] border"
        >
          <Text style={{ color: colors.primary }} className="text-[10px] font-black tracking-[3px] uppercase mb-5">DigitalBuilder Commitment</Text>
          <Text style={{ color: colors.textMuted }} className="text-xs leading-7 italic">
            AKTU BRAND is an independent utility by DigitalBuilder. It is committed to the highest standards of student data safety. We do not sell user data, nor do we encourage misuse of academic information.
          </Text>
          <View className="mt-8 flex-row items-center opacity-60">
             <Ionicons name="shield-checkmark" size={14} color={colors.primary} />
             <Text style={{ color: colors.text }} className="ml-2 text-[8px] font-black uppercase tracking-widest">Architected & Secured by DigitalBuilder</Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={() => Linking.openURL('mailto:degital.builder@gmail.com')}
          style={{ 
            backgroundColor: isDark ? `${colors.primary}10` : `${colors.primary}05`, 
            borderColor: `${colors.primary}20`,
            shadowColor: colors.primary,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.1,
            shadowRadius: 10,
            elevation: 2,
          }}
          className="mt-12 py-6 rounded-[32px] items-center border"
        >
          <Text style={{ color: colors.primary }} className="font-black tracking-widest text-[9px] uppercase">Contact Team: degital.builder@gmail.com</Text>
        </TouchableOpacity>

        <Text className="mt-10 text-center text-[8px] font-bold uppercase tracking-[4px] opacity-30" style={{ color: colors.textMuted }}>
           © 2026 AKTU BRAND • ELITE SERIES
        </Text>
      </ScrollView>
    </View>
  );
}
