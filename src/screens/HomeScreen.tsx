import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationProp, useFocusEffect } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import CategoryGrid from '../components/home/CategoryGrid';
import GreetingSection from '../components/home/GreetingSection';
import NotificationSection from '../components/home/NotificationSection';
import PYQCollections from '../components/home/PYQCollections';
import { useAuth } from '../context/AuthContext';
import { useHeader } from '../context/HeaderContext';
import { useNotifications } from '../context/NotificationContext';
import { useTheme } from '../context/ThemeContext';
import { MainTabParamList } from '../types/navigation';
import { trackScreenView } from '../services/analytics';
import AdaptiveBannerAd from '../components/ui/AdaptiveBannerAd';

export default function HomeScreen({ navigation }: { navigation: NavigationProp<MainTabParamList> }) {
  const { user } = useAuth();
  const { setHeaderConfig } = useHeader();
  const { theme, colors } = useTheme();
  const { isPermissionGranted, toggleNotifications } = useNotifications();
  const [search, setSearch] = useState('');
  const [pyqData, setPyqData] = useState<any>(null);

  const [welcomeVisible, setWelcomeVisible] = useState(false);
  const scrollRef = useRef<any>(null);

  // Lazy load data to speed up cold start
  useEffect(() => {
    const loadData = async () => {
      try {
        const data = require('../../assets/data/optimisePyqs.json');
        setPyqData(data);

        // Check if welcome card was hidden
        const isHidden = await AsyncStorage.getItem('@welcome_card_hidden');
        if (isHidden !== 'true') setWelcomeVisible(true);
      } catch (e) {
        console.error('Failed to load stats data:', e);
      }
    };
    loadData();

    return () => { };
  }, []);

  const stats = useMemo(() => {
    if (!pyqData) return {};
    const counts: Record<string, number> = {};
    Object.entries(pyqData).forEach(([course, semesters]: [string, any]) => {
      let total = 0;
      Object.entries(semesters).forEach(([, years]: [string, any]) => {
        Object.entries(years).forEach(([, files]: [string, any]) => { total += files.length; });
      });
      counts[course] = total;
    });
    return counts;
  }, [pyqData]);

  const displayName = useMemo(() => {
    const name = user?.name?.split(' ')[0] || 'Student';
    return name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
  }, [user?.name]);

  useFocusEffect(useCallback(() => {
    setHeaderConfig({ title: 'AKTU BRAND', isResultView: false, showBack: false });
    trackScreenView('Home', 'HomeScreen');
  }, [setHeaderConfig]));

  return (
    <View className="flex-1" style={{ backgroundColor: colors.background }}>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={{ paddingBottom: 140 }}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
      >
        <GreetingSection userName={displayName} />

        {/* 🎯 Middle Banner Ad */}
        <View className="mt-8">
          <AdaptiveBannerAd />
        </View>

        {/* 🔔 Dual Quick Access Cards */}
        <Animated.View entering={FadeInDown.delay(300)} className="px-6 mt-8 flex-row gap-4">
          <TouchableOpacity
            onPress={() => navigation.navigate('ResultTab' as any)}
            className="flex-1 p-6 rounded-[24px] border justify-between relative overflow-hidden"
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
              elevation: 5,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 6 },
              shadowOpacity: 0.08,
              shadowRadius: 12
            }}
          >
            <View className="absolute top-4 right-4 w-9 h-9 rounded-full items-center justify-center" style={{ backgroundColor: `${colors.primary}15` }}>
              <Ionicons name="arrow-up" size={16} color={colors.primary} style={{ transform: [{ rotate: '45deg' }] }} />
            </View>

            <View style={{ backgroundColor: `${colors.primary}10` }} className="h-16 w-16 rounded-2xl items-center justify-center mb-6">
              <Ionicons name="trophy" size={32} color={colors.primary} />
            </View>
            <View>
              <Text className="text-sm font-black tracking-tight mb-1 uppercase" style={{ color: colors.text }}>Results</Text>
              <Text className="text-[10px] leading-4 font-medium opacity-50" style={{ color: colors.text }}>
                Access digital scorecards and metrics.
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => navigation.navigate('CircularTab' as any)}
            className="flex-1 p-6 rounded-[24px] border justify-between relative overflow-hidden"
            style={{
              backgroundColor: colors.surface,
              borderColor: colors.border,
              elevation: 5,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 6 },
              shadowOpacity: 0.08,
              shadowRadius: 12
            }}
          >
            <View className="absolute top-4 right-4 w-9 h-9 rounded-full items-center justify-center" style={{ backgroundColor: `${colors.primary}15` }}>
              <Ionicons name="arrow-up" size={16} color={colors.primary} style={{ transform: [{ rotate: '45deg' }] }} />
            </View>

            <View style={{ backgroundColor: `${colors.primary}10` }} className="h-16 w-16 rounded-2xl items-center justify-center mb-6">
              <Ionicons name="newspaper" size={32} color={colors.primary} />
            </View>
            <View>
              <Text className="text-sm font-black tracking-tight mb-1 uppercase" style={{ color: colors.text }}>Circulars</Text>
              <Text className="text-[10px] leading-4 font-medium opacity-50" style={{ color: colors.text }}>
                Stay informed with university bulletins.
              </Text>
            </View>
          </TouchableOpacity>
        </Animated.View>

        <View className="mt-12">
          
          <NotificationSection />
        </View>

        <View className="mt-12">
          <View className="px-6 mb-4 flex-row items-center justify-between">
            <Text className="text-[10px] font-black uppercase tracking-[4px] opacity-40" style={{ color: colors.textMuted }}>
              Academic Repository
            </Text>
            <View className="h-[1px] flex-1 ml-4 opacity-10" style={{ backgroundColor: colors.textMuted }} />
          </View>
          <PYQCollections
            stats={stats}
            onNavigateToPYQ={(course) => navigation.navigate('PYQTab' as any, { initialCourse: course })}
          />
        </View>

        <View className="mt-12">
          <View className="px-6 mb-4 flex-row items-center justify-between">
            <Text className="text-[10px] font-black uppercase tracking-[4px] opacity-40" style={{ color: colors.textMuted }}>
              Services & Tools
            </Text>
            <View className="h-[1px] flex-1 ml-4 opacity-10" style={{ backgroundColor: colors.textMuted }} />
          </View>
          <CategoryGrid />
        </View>

        {/* 🎯 Banner Ad at bottom for monetization */}
        {/* 🎯 Bottom Banner Ad */}
        <View className="mt-12 mb-20">
          <AdaptiveBannerAd />
        </View>

      </ScrollView>
    </View>
  );
}
