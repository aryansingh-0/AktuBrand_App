import { Ionicons } from '@expo/vector-icons';
import { RouteProp, useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import { FlashList } from '@shopify/flash-list';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Dimensions, Text, View } from 'react-native';
import FileItem from '../components/pyq/FileItem';
import FolderItem from '../components/pyq/FolderItem';
import PYQBreadcrumb from '../components/pyq/PYQBreadcrumb';
import PYQSearchBar from '../components/pyq/PYQSearchBar';
import AdaptiveBannerAd from '../components/ui/AdaptiveBannerAd';
import ImageView from '../components/ui/ImageView';
import NativeAd, { HasNativeAd } from '../components/ui/NativeAd';
import { useHeader } from '../context/HeaderContext';
import { useTheme } from '../context/ThemeContext';
import { MainTabParamList } from '../types/navigation';

const FlashListAny = FlashList as any;

export default function PYQScreen() {
  const route = useRoute<RouteProp<MainTabParamList, 'PYQTab'>>();
  const navigation = useNavigation<any>();
  const { setHeaderConfig } = useHeader();
  const { colors } = useTheme();
  const [path, setPath] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [pyqData, setPyqData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [viewCount, setViewCount] = useState(0);

  // Lazy load the massive JSON to avoid app startup delay
  useEffect(() => {
    const loadData = async () => {
      try {
        const data = require('../../assets/data/optimisePyqs.json');
        setPyqData(data);
      } catch (error) {
        console.error('Failed to load PYQ data:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  useFocusEffect(useCallback(() => {
    setHeaderConfig({ title: 'PYQ REPOSITORY', isResultView: false, showBack: false });
  }, [setHeaderConfig]));

  useEffect(() => {
    const params = route.params as any;
    if (params?.initialCourse) {
      setPath([params.initialCourse]);
      navigation.setParams({ initialCourse: undefined } as any);
    }
  }, [route.params, navigation]);

  const formatDisplayName = (name: string, year: string) =>
    name.replace('.pdf', '').replace(/-/g, ' ').replace(/_/g, ' ')
      .split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ') +
    (year ? ` (${year})` : '');

  const currentItems = useMemo(() => {
    if (!pyqData) return [];
    if (searchQuery.trim().length > 0) {
      const results: any[] = [];
      const query = searchQuery.trim().toLowerCase();
      Object.entries(pyqData || {}).forEach(([course, semesters]: [string, any]) => {
        if (!semesters) return;
        Object.entries(semesters).forEach(([sem, years]: [string, any]) => {
          if (!years) return;
          Object.entries(years).forEach(([year, files]: [string, any]) => {
            if (Array.isArray(files)) {
              files.forEach((file: any) => {
                if (file && file.name && file.name.toLowerCase().includes(query))
                  results.push({ ...file, course, sem, year, displayName: formatDisplayName(file.name, year) });
              });
            }
          });
        });
      });
      return results;
    }
    let current: any = pyqData;
    path.forEach(p => { if (current[p]) current = current[p]; });
    if (Array.isArray(current)) return current.filter(f => f && f.name).map(f => ({ ...f, type: 'file', displayName: formatDisplayName(f.name, '') }));
    return Object.keys(current).map(k => ({ name: k, type: 'folder' }));
  }, [pyqData, path, searchQuery]);

  const handleSelect = (item: any) => {
    if (item.type === 'folder') {
      setPath(prev => [...prev, item.name]);
    } else {
      const nextCount = viewCount + 1;
      let shouldShowAd = false;

      if (nextCount >= 3) {
        shouldShowAd = true;
      } else {
        // Random chance: ~33% for 1st, ~66% for 2nd (if 1st didn't show)
        const threshold = nextCount === 1 ? 0.33 : 0.66;
        shouldShowAd = Math.random() < threshold;
      }

      if (shouldShowAd) {
        setViewCount(0);
      } else {
        setViewCount(nextCount);
      }

      navigation.navigate('PDFViewer' as any, {
        url: item?.url,
        title: item?.displayName || item?.name || 'Document',
        showAd: shouldShowAd // Pass flag for background loading ad
      });
    }
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center" style={{ backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text className="mt-4 text-[10px] font-black tracking-widest uppercase" style={{ color: colors.textMuted }}>
          Initializing Repository...
        </Text>
      </View>
    );
  }

  const HERO_HEIGHT = Dimensions.get('window').height * 0.25;

  return (
    <View className="flex-1" style={{ backgroundColor: colors.background }}>
      {/* <View className="px-6 mt-6 mb-8 rounded-[40px] overflow-hidden relative" style={{ height: HERO_HEIGHT }}>
        <ImageView height={HERO_HEIGHT} source={require('../../assets/customImage/dashboard.webp')} />
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.8)']}
          style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '60%' }}
        />
        <View className="absolute bottom-10 left-8">
          <Text className="text-[10px] font-black uppercase tracking-[4px] text-white/50 mb-2">
            Academic Repository
          </Text>
          <Text className="text-3xl font-black text-white tracking-tighter">
            Previous Papers
          </Text>
        </View>
      </View> */}
      <PYQSearchBar value={searchQuery} onChangeText={setSearchQuery} />

      <PYQBreadcrumb path={path} searchQuery={searchQuery} onNavigate={setPath} />

      <FlashListAny
        data={currentItems}
        estimatedItemSize={70}
        keyExtractor={(item, index) => (item.name || item.url) + index}
        renderItem={({ item, index }) => {
          if (!item) return null;
          return (
            <React.Fragment>
              <View className="px-1">
                {item.type === 'folder'
                  ? <FolderItem item={item} pathLength={path.length} onPress={handleSelect} />
                  : <FileItem item={item} onPress={handleSelect} />}
              </View>

              {/* 🎯 Inject Native Ad at index 5 */}
              {index === 5 && HasNativeAd && (
                <View className="my-8">
                  <NativeAd />
                </View>
              )}
            </React.Fragment>
          );
        }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 160 }}
        scrollEventThrottle={16}
        ListHeaderComponent={
          <View>


            <View className="mb-10">
              <AdaptiveBannerAd />
            </View>
            <View className="mb-8 px-6 flex-row items-center justify-between">
              <View className="flex-row items-center">
                <View className="w-1.5 h-4 rounded-full mr-3" style={{ backgroundColor: colors.primary }} />
                <Text className="text-[10px] font-black uppercase tracking-[4px]" style={{ color: colors.textMuted }}>
                  {searchQuery.length > 0 ? 'Search Results' : 'Repository'}
                </Text>
              </View>
              <View style={{ backgroundColor: `${colors.primary}10` }} className="px-3 py-1 rounded-full">
                <Text className="text-[9px] font-black tracking-widest" style={{ color: colors.primary }}>
                  {currentItems.length} ITEMS
                </Text>
              </View>
            </View>
          </View>
        }
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center py-24">
            <View className="p-6 rounded-3xl mb-6" style={{ backgroundColor: `${colors.textMuted}05` }}>
              <Ionicons name="search-outline" size={32} color={colors.border} />
            </View>
            <Text className="text-[10px] font-black tracking-[4px] uppercase opacity-30" style={{ color: colors.textMuted }}>No matches found</Text>
          </View>
        }
        ListFooterComponent={
          <View className="mt-10 mb-10">
            <AdaptiveBannerAd />
          </View>
        }
      />
    </View>
  );
}
