import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Linking, RefreshControl, ScrollView, Share, Text, View } from 'react-native';
import CircularItem from '../components/circular/CircularItem';
import CircularsEmptyState from '../components/circular/CircularsEmptyState';
import CircularsTabs from '../components/circular/CircularsTabs';
import OfficialCircularsHeader from '../components/circular/OfficialCircularsHeader';
import { StatusBanner } from '../components/circular/StatusBanners';
import AdaptiveBannerAd from '../components/ui/AdaptiveBannerAd';
import BackgroundGlows from '../components/ui/BackgroundGlows';
import EliteModal from '../components/ui/EliteModal';
import NativeAd from '../components/ui/NativeAd';
import { CircularSkeleton } from '../components/ui/Skeleton';
import TurnstileCaptcha from '../components/ui/TurnstileCaptcha';
import { useHeader } from '../context/HeaderContext';
import { useSaved } from '../context/SavedContext';
import { useTheme } from '../context/ThemeContext';
import { showInterstitialAd } from '../services/ads';
import { getCirculars } from '../services/api';

const CACHE_KEY = '@aktu_circulars_cache';
const CACHE_TIME_KEY = '@aktu_circulars_cache_time';
const CACHE_EXPIRY = 3 * 60 * 60 * 1000; // 3 Hours in ms


export default function CircularsScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { setHeaderConfig } = useHeader();
  const { colors, theme } = useTheme();
  const { savedItems, saveItem, removeItem, isItemSaved } = useSaved();

  const [activeTab, setActiveTab] = useState<'all' | 'saved'>('all');
  const [circulars, setCirculars] = useState<any[]>([]);
  const [cacheTimestamp, setCacheTimestamp] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [isVerified, setIsVerified] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [alertConfig, setAlertConfig] = useState({ visible: false, title: '', message: '', type: 'info' as any });

  const SITE_KEY = '0x4AAAAAADK_DobzBb3LLGH6';

  const loadCachedData = async () => {
    try {
      const cached = await AsyncStorage.getItem(CACHE_KEY);
      const cachedTime = await AsyncStorage.getItem(CACHE_TIME_KEY);
      if (cached) setCirculars(JSON.parse(cached));
      if (cachedTime) setCacheTimestamp(parseInt(cachedTime));
    } catch (e) {
      console.error('Failed to load circulars cache:', e);
    }
  };

  const fetchCircularData = async (isManual = false, token?: string) => {
    if (isManual) setRefreshing(true);
    setLoading(true);
    try {
      const data = await getCirculars(token || captchaToken || undefined);
      if (data && data.length > 0) {
        const now = Date.now();
        setCirculars(data);
        setCacheTimestamp(now);
        await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(data));
        await AsyncStorage.setItem(CACHE_TIME_KEY, now.toString());
      }
    } catch (error) {
      console.error('Error fetching circulars:', error);
    } finally {
      setRefreshing(false);
      setLoading(false);
      setIsVerified(false);
      setCaptchaToken(null);
    }
  };

  useFocusEffect(useCallback(() => {
    setHeaderConfig({ title: 'AKTU CIRCULARS', showBack: false, isResultView: false });

    // Auto-trigger loading if empty or stale (3 hours)
    const checkStale = async () => {
      const cachedTime = await AsyncStorage.getItem(CACHE_TIME_KEY);
      const now = Date.now();
      const isStale = !cachedTime || (now - parseInt(cachedTime) > CACHE_EXPIRY);

      if (isStale && !refreshing && activeTab === 'all') {
        setIsVerifying(true);
      }
    };

    checkStale();
  }, [setHeaderConfig, activeTab, refreshing]));


  useEffect(() => { loadCachedData(); }, []);

  useEffect(() => {
    if (route.params?.refresh) {
      setRefreshing(true);
      setIsVerifying(true);
      navigation.setParams({ refresh: undefined });
    }
  }, [route.params?.refresh]);

  const handlePress = (item: any) => {
    const url = item.pdfUrl || item.data?.url;
    showInterstitialAd(() => {
      if (url) Linking.openURL(url).catch(() => setAlertConfig({
        visible: true, title: 'Link Error', message: 'Unable to open link.', type: 'error'
      }));
    });
  };

  const handleShare = async (item: any) => {
    try {
      const title = item.title || 'AKTU Circular';
      const url = item.pdfUrl || '';
      await Share.share({
        message: `📢 Latest Circulars\n📋 ${title}\n\n🔗 ${url}\n\n⚡ Download AKTU Brand App for Instant AKTU Updates: \nhttps://play.google.com/store/apps/details?id=com.aktubrand`,
        title
      });
    } catch (e) { }
  };

  const handleSave = async (item: any) => {
    const isFirstSave = savedItems.length === 0;
    await saveItem(item);
    if (isFirstSave) setAlertConfig({
      visible: true, title: 'Saved!', message: "Circular bookmarked in 'Saved Collection'.", type: 'info'
    });
  };

  const isCacheStale = useMemo(() => {
    if (!cacheTimestamp) return true;
    return Date.now() - cacheTimestamp > CACHE_EXPIRY;
  }, [cacheTimestamp]);

  const renderedCirculars = useMemo(() => {
    const list = activeTab === 'all' ? circulars : savedItems;
    if (list.length === 0) return <CircularsEmptyState activeTab={activeTab} />;

    let latestDateStr = '';
    if (activeTab === 'all' && list.length > 0) {
      let maxTimestamp = 0;
      list.forEach(item => {
        const d = item.postedOn || item.date;
        if (d) {
          const ts = new Date(d).getTime();
          if (!isNaN(ts) && ts > maxTimestamp) {
            maxTimestamp = ts;
            latestDateStr = d;
          }
        }
      });
      if (!latestDateStr && list[0]) latestDateStr = list[0].postedOn || list[0].date || '';
    }

    return list.map((item, index) => {
      const itemDate = item.postedOn || item.date;
      const isLatest = activeTab === 'all' && itemDate === latestDateStr && latestDateStr !== '';

      return (
        <React.Fragment key={item._id || item.id || `circular_${index}`}>
          <View className="mb-2">
            <CircularItem
              item={item} index={index} activeTab={activeTab}
              isSaved={isItemSaved(item.pdfUrl)} isLatest={isLatest}
              onPress={handlePress} onShare={handleShare} onSave={handleSave} onRemove={removeItem}
            />
          </View>
          {index === 2 && activeTab === 'all' && <NativeAd />}
          {index === 4 && activeTab === 'all' && <AdaptiveBannerAd />}
          {index === 8 && activeTab === 'all' && <NativeAd />}
        </React.Fragment>
      );
    });
  }, [activeTab, circulars, savedItems, isItemSaved, colors, handlePress, handleShare, handleSave, removeItem]);

  return (
    <View className="flex-1" >
      <ScrollView
        className="flex-1" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false} scrollEventThrottle={16}
        refreshControl={
          activeTab === 'all' ? (
            <RefreshControl
              refreshing={refreshing} onRefresh={() => { setRefreshing(true); setIsVerifying(true); }}
              tintColor={colors.primary} colors={[colors.primary]}
            />
          ) : undefined
        }
      >
        <BackgroundGlows />

        {activeTab === 'all' && !loading && isCacheStale && circulars.length > 0 && !isVerifying && (
          <StatusBanner type="stale" onPress={() => { setRefreshing(true); setIsVerifying(true); }} />
        )}

        <CircularsTabs activeTab={activeTab} setActiveTab={setActiveTab} savedCount={savedItems.length} />

        {activeTab === 'all' && (isVerifying || (isCacheStale && !circulars.length && !loading)) && (
          <View className="mb-6 mt-4">
            <View
              className="overflow-hidden rounded-2xl"
              style={{
                backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.01)',
                borderWidth: 1,
                borderColor: theme === 'dark' ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.1)',
                elevation: 0,
              }}
            >
              <View className="p-6">
                <View className="flex-row items-center mb-5">
                  <View
                    className="h-9 w-9 rounded-full items-center justify-center"
                    style={{ backgroundColor: `${colors.primary}20` }}
                  >
                    <Ionicons name="sync" size={16} color={colors.primary} />
                  </View>
                  <View className="ml-3 flex-1">
                    <Text className="text-[10px] font-black uppercase tracking-[2px]" style={{ color: colors.primary }}>
                      Fetching Update
                    </Text>
                  </View>
                </View>

                <Text
                  className="text-base font-bold leading-6 mb-6"
                  style={{ color: colors.text }}
                >
                  Loading the new updated circular...
                </Text>

                <View className="items-center w-full">
                  <TurnstileCaptcha
                    siteKey={SITE_KEY}
                    onVerify={(token) => {
                      setCaptchaToken(token); setIsVerified(true); setIsVerifying(false);
                      fetchCircularData(false, token);
                    }}
                    onError={() => { setIsVerified(false); setIsVerifying(false); setRefreshing(false); }}
                    noContainer={true}
                  />
                </View>
              </View>
            </View>
          </View>
        )}

        {loading && circulars.length === 0 ? (
          <CircularSkeleton showHero={false} />
        ) : (
          <>
            {activeTab === 'saved' && savedItems.length > 0 && <StatusBanner type="storage" />}
            {activeTab === 'all' && isVerified && <OfficialCircularsHeader />}
            {renderedCirculars}
          </>
        )}
      </ScrollView>

      <EliteModal
        visible={showPremiumModal} onClose={() => setShowPremiumModal(false)}
        onConfirm={() => { setShowPremiumModal(false); navigation.navigate('Support' as any); }}
        title="Scholar Elite" message="This academic circular is reserved for Elite members. Support the app to unlock all premium archives."
        confirmText="UNLOCK ELITE" type="confirm"
      />

      <EliteModal
        visible={alertConfig.visible} onClose={() => setAlertConfig({ ...alertConfig, visible: false })}
        title={alertConfig.title} message={alertConfig.message} type={alertConfig.type}
      />
    </View>
  );
}
