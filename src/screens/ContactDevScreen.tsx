import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useCallback } from 'react';
import { Linking, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useHeader } from '../context/HeaderContext';
import { useTheme } from '../context/ThemeContext';

export default function ContactDevScreen() {
  const navigation = useNavigation();
  const { setHeaderConfig } = useHeader();
  const { colors } = useTheme();

  useFocusEffect(useCallback(() => {
    setHeaderConfig({ title: 'ABOUT DEVELOPER', isResultView: false, showBack: true });
  }, []));

  return (
    <View className="flex-1" style={{ backgroundColor: colors.background }}>

      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 60 }} showsVerticalScrollIndicator={false}>
        <View className="mb-10 items-center mt-4">
          <View
            style={{ backgroundColor: `${colors.primary}15`, borderColor: `${colors.primary}30` }}
            className="w-24 h-24 rounded-full justify-center items-center mb-6 border shadow-2xl"
          >
            <Ionicons name="shield-checkmark" size={40} color={colors.primary} />
          </View>
          <Text style={{ color: colors.text }} className="text-3xl font-black mb-2 text-center tracking-wide uppercase">DigitalBuilder</Text>
          <Text style={{ color: colors.primary }} className="text-xs font-black tracking-[4px] uppercase mb-8">Official Platform Build</Text>
          
          <View 
            className="p-6 rounded-[32px] border mb-8"
            style={{ backgroundColor: colors.surface, borderColor: colors.border }}
          >
            <Text style={{ color: colors.text }} className="text-sm font-black mb-3">Transparency & Safety</Text>
            <Text style={{ color: colors.textMuted }} className="text-[11px] leading-6 mb-4">
              This platform is architected by <Text className="font-bold" style={{ color: colors.primary }}>DigitalBuilder</Text>. To provide you with the most accurate academic records, we utilize a secure, encrypted 3rd-party integration that fetches results directly from the university's data sources.
            </Text>
            <View className="flex-row items-center py-3 px-4 rounded-2xl bg-green-500/10 border border-green-500/20">
              <Ionicons name="lock-closed" size={14} color="#22c55e" />
              <Text className="ml-3 text-[#22c55e] text-[10px] font-black uppercase tracking-widest">End-to-End Secure Fetching</Text>
            </View>
          </View>

          <Text style={{ color: colors.textMuted }} className="text-center text-[11px] leading-6 px-6 italic">
            "Our mission is to provide AKTU students with the most seamless and secure experience possible."
          </Text>
        </View> 

        <View
          style={{ backgroundColor: `${colors.primary}15`, borderColor: `${colors.primary}30` }}
          className="p-8 rounded-[40px] items-center border shadow-lg"
        >
          <Text style={{ color: colors.primary }} className="text-xl font-black mb-2 text-center tracking-widest uppercase">Contact Team</Text>
          <Text style={{ color: colors.textMuted }} className="text-center text-xs mb-8 leading-5">
            For collaboration, feedback, or technical support, please reach out to our team.
          </Text>
          <TouchableOpacity
            onPress={() => Linking.openURL('mailto:degital.builder@gmail.com')}
            style={{ backgroundColor: colors.surface, borderColor: colors.border }}
            className="w-full border px-6 py-5 rounded-full items-center shadow-xl"
          >
            <Text style={{ color: colors.text }} className="font-black tracking-widest text-[10px] uppercase">degital.builder@gmail.com</Text>
          </TouchableOpacity>
        </View>

        <View className="mt-12 items-center opacity-40">
           <Text style={{ color: colors.textMuted }} className="text-[9px] font-bold uppercase tracking-[3px]">
             Architected & Secured by DigitalBuilder
           </Text>
           <Text style={{ color: colors.textMuted }} className="text-[8px] mt-1 uppercase font-black">
             © 2026 AKTU BRAND • Elite Series
           </Text>
        </View>
      </ScrollView>
    </View>
  );
}
