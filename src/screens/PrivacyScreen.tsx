import { Ionicons } from '@expo/vector-icons';
import { useEffect } from 'react';
import { Linking, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useHeader } from '../context/HeaderContext';
import { useTheme } from '../context/ThemeContext';

const PRIVACY_ITEMS = [
  {
    icon: 'shield-checkmark-outline',
    title: 'DIGITALBUILDER ARCHITECTURE',
    description: 'This platform is architected by DigitalBuilder to ensure a premium, secure, and student-focused experience. Every aspect of the app is designed with high security standards.'
  },
  {
    icon: 'globe-outline',
    title: 'SECURE 3RD-PARTY INTEGRATION',
    description: 'For fetching academic records, we utilize a secure, encrypted 3rd-party integration. This allows us to deliver results directly from university data sources without storing them permanently on our servers.'
  },
  {
    icon: 'lock-closed-outline',
    title: 'DATA LOCALIZATION',
    description: 'When you fetch a result, it is cached locally on your device for your convenience. We do not maintain a permanent database of your academic performance on our backend.'
  },
  {
    icon: 'person-outline',
    title: 'ACCOUNT SECURITY',
    description: 'We only store essential details: Name, Email ID, and your encrypted Password. This data is strictly used to provide you with a personalized and secure login across your devices.'
  },
  {
    icon: 'information-circle-outline',
    title: 'INDEPENDENT PLATFORM',
    description: 'AKTU BRAND is an independent utility by DigitalBuilder. It is NOT affiliated with, or endorsed by APJ Abdul Kalam Technical University (AKTU). We function as a resource tool for student empowerment.'
  },
  {
    icon: 'globe-outline',
    title: 'OFFICIAL SOURCE',
    description: 'This is an unofficial app. For authentic university information, official circulars, and primary records, students are advised to navigate to the official portal: https://aktu.ac.in/.'
  },
  {
    icon: 'flash-outline',
    title: 'AUTOMATED EFFICIENCY',
    description: 'We simplify the complex university portals by automating data retrieval securely on your behalf. This eliminates the need for manual navigation and repetitive captcha entries.'
  },
  {
    icon: 'mail-outline',
    title: 'PRIVACY INQUIRIES',
    description: 'For any concerns regarding data privacy or security protocols, please reach out directly to the DigitalBuilder team at degital.builder@gmail.com.'
  }
];

export default function PrivacyScreen() {
  const { colors } = useTheme();
  const { setHeaderConfig } = useHeader();

  useEffect(() => {
    setHeaderConfig({ title: 'PRIVACY & SECURITY', isResultView: false, showBack: true });
  }, []);

  return (
    <View className="flex-1" style={{ backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 60 }} showsVerticalScrollIndicator={false}>
        <View className="mb-8">
          <Text style={{ color: colors.primary }} className="text-xs font-black tracking-[3px] uppercase mb-2">DigitalBuilder Protected</Text>
          <Text style={{ color: colors.text }} className="text-2xl font-black tracking-wide">Elite Privacy Policy.</Text>
        </View>

        {PRIVACY_ITEMS.map((item, index) => (
          <View
            key={index}
            style={{ backgroundColor: colors.surface, borderColor: colors.border }}
            className="mb-6 p-6 rounded-[32px] border"
          >
            <View className="flex-row items-center mb-4">
              <View
                style={{ backgroundColor: `${colors.primary}15`, borderColor: `${colors.primary}30` }}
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
          style={{ backgroundColor: colors.surface, borderColor: colors.border }}
          className="mt-8 p-10 rounded-[48px] border shadow-xl"
        >
          <Text style={{ color: colors.primary }} className="text-[10px] font-black tracking-[3px] uppercase mb-5">Our Security Commitment</Text>
          <Text style={{ color: colors.textMuted }} className="text-xs leading-7 italic">
            AKTU BRAND, by DigitalBuilder, is committed to the highest standards of student data safety. We do not sell user data, nor do we encourage misuse of academic information. Our platform is a bridge between students and their academic data, built on transparency and security.
          </Text>
          <View className="mt-8 flex-row items-center opacity-60">
             <Ionicons name="shield-checkmark" size={14} color={colors.primary} />
             <Text style={{ color: colors.text }} className="ml-2 text-[8px] font-black uppercase tracking-widest">End-to-End Encryption Enabled</Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={() => Linking.openURL('mailto:degital.builder@gmail.com')}
          style={{ backgroundColor: `${colors.primary}10`, borderColor: `${colors.primary}20` }}
          className="mt-12 py-6 rounded-[32px] items-center border"
        >
          <Text style={{ color: colors.primary }} className="font-black tracking-widest text-[9px] uppercase">Data Concerns? Email DigitalBuilder</Text>
        </TouchableOpacity>

        <Text className="mt-10 text-center text-[8px] font-bold uppercase tracking-[4px] opacity-30" style={{ color: colors.textMuted }}>
           V 2.0.4 • DIGITALBUILDER SECURE BUILD
        </Text>
      </ScrollView>
    </View>
  );
}
