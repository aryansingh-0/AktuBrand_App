import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { useCallback, useEffect, useState } from 'react';
import { Dimensions, Linking, RefreshControl, ScrollView, Share, Text, TouchableOpacity, View } from 'react-native';
import CircularItem from '../components/circular/CircularItem';
import AdaptiveBannerAd from '../components/ui/AdaptiveBannerAd';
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

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function CircularsScreen() {
  const navigation = useNavigation<any>();
  const { setHeaderConfig } = useHeader();
  const { colors, theme } = useTheme();
  const { savedItems, saveItem, removeItem, isItemSaved } = useSaved();

  const [activeTab, setActiveTab] = useState<'all' | 'saved'>('all');
  const [circulars, setCirculars] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [isVerified, setIsVerified] = useState(false);
  const [alertConfig, setAlertConfig] = useState({ visible: false, title: '', message: '', type: 'info' as any });

  // 🛡️ Replace with your actual Turnstile Site Key
  const SITE_KEY = '0x4AAAAAADK_DobzBb3LLGH6';

  const loadCachedData = async () => {
    try {
      const cached = await AsyncStorage.getItem(CACHE_KEY);
      if (cached) {
        setCirculars(JSON.parse(cached));
      }
    } catch (e) {
      console.error('Failed to load circulars cache:', e);
    }
  };

  const fetchCircularData = async (isManual = false, token?: string) => {
    if (isManual) setRefreshing(true);
    if (!isManual) showInterstitialAd(() => { });

    setLoading(true);
    try {
      const data = await getCirculars(token || captchaToken || undefined);
      if (data && data.length > 0) {
        setCirculars(data);
        await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(data));
      }
    } catch (error) {
      console.error('Error fetching circulars:', error);
    } finally {
      if (isManual) setRefreshing(false);
      setLoading(false);
      // 🛡️ Clear verification so the next refresh needs a new token
      setIsVerified(false);
      setCaptchaToken(null);
    }
  };

  useFocusEffect(useCallback(() => {
    setHeaderConfig({ title: 'AKTU CIRCULARS', showBack: false, isResultView: false });
  }, [setHeaderConfig]));

  useEffect(() => {
    loadCachedData();
  }, []);

  const handlePress = (item: any) => {
    const url = item.pdfUrl || item.data?.url;
    const openPDF = () => {
      if (url) {
        Linking.openURL(url).catch(() => setAlertConfig({
          visible: true,
          title: 'Link Error',
          message: 'Unable to open this document link. Please try again later.',
          type: 'error'
        }));
      }
    };
    showInterstitialAd(openPDF);
  };

  const handleShare = async (item: any) => {
    try {
      const title = item.title || 'AKTU Circular';
      const url = item.pdfUrl || '';
      await Share.share({
        message: `📋 ${title}\n\n🔗 ${url}\n\nShared via AKTU Brand`,
        title: title,
      });
    } catch (e) {

    }
  };

  const handleSave = async (item: any) => {
    if (isItemSaved(item.pdfUrl)) {
      return;
    }

    // 💡 Only show the tutorial popup for the VERY FIRST save
    const isFirstSave = savedItems.length === 0;

    await saveItem(item);

    if (isFirstSave) {
      setAlertConfig({
        visible: true,
        title: 'Saved to Collection!',
        message: "This circular has been successfully bookmarked. It is now stored in your private 'Saved Collection' and will not appear in your main notifications history.",
        type: 'info'
      });
    }
  };

  const renderEmptyState = () => (
    <View className="flex-1 items-center justify-center p-8 mt-10">
      <View className="h-20 w-20 rounded-full items-center justify-center mb-6" style={{ backgroundColor: colors.surfaceLight }}>
        <Ionicons name={activeTab === 'all' ? "document-text-outline" : "bookmark-outline"} size={40} color={colors.textMuted} />
      </View>
      <Text className="text-lg font-black tracking-widest uppercase mb-2" style={{ color: colors.text }}>
        {activeTab === 'all' ? 'No Circulars' : 'No Bookmarks'}
      </Text>
      <Text className="text-center text-xs font-medium leading-5" style={{ color: colors.textMuted }}>
        {activeTab === 'all'
          ? "We couldn't find any recent circulars. Please pull down to refresh."
          : "You haven't saved any circulars yet. Tap the 'Save' button on any update to keep it here."}
      </Text>
    </View>
  );

  const HERO_HEIGHT = Dimensions.get('window').height * 0.25;

  return (
    <View className="flex-1" style={{ backgroundColor: colors.background }}>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        refreshControl={
          activeTab === 'all' ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchCircularData(true)}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          ) : undefined
        }
      >
        {/* 🛡️ Background Verification (Hidden but active during loading) */}
        {activeTab === 'all' && (
          <TurnstileCaptcha
            siteKey={SITE_KEY}
            visible={false}
            onVerify={(token) => {
              setCaptchaToken(token);
              setIsVerified(true);
              fetchCircularData(false, token);
            }}
            onError={(err) => {
              setIsVerified(false);
            }}
          />
        )}

        {/* <View className="mt-2 mb-8 rounded-[40px] overflow-hidden relative" style={{ height: HERO_HEIGHT }}>
          <ImageView height={HERO_HEIGHT} source={require('../../assets/customImage/dashboard.webp')} />
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.8)']}
            style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '60%' }}
          />
          <View className="absolute bottom-10 left-8">
            <Text className="text-[10px] font-black uppercase tracking-[4px] text-white/50 mb-2">
              Official Bulletins
            </Text>
            <Text className="text-3xl font-black text-white tracking-tighter">
              Latest Updates
            </Text>
          </View>
        </View> */}

        <View className="mb-10">
          <View className="flex-row items-center p-1.5 rounded-[28px]" style={{ backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)' }}>
            <TouchableOpacity
              onPress={() => setActiveTab('all')}
              className="flex-1 py-3.5 items-center justify-center rounded-[22px]"
              style={{ backgroundColor: activeTab === 'all' ? colors.primary : 'transparent' }}
            >
              <Text className="text-[10px] font-black uppercase tracking-[2px]" style={{ color: activeTab === 'all' ? '#ffffff' : colors.textMuted }}>
                Latest
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setActiveTab('saved')}
              className="flex-1 py-3.5 items-center justify-center rounded-[22px] flex-row"
              style={{ backgroundColor: activeTab === 'saved' ? colors.primary : 'transparent' }}
            >
              <Text className="text-[10px] font-black uppercase tracking-[2px]" style={{ color: activeTab === 'saved' ? '#ffffff' : colors.textMuted }}>
                Saved
              </Text>
              {savedItems.length > 0 && (
                <View style={{ backgroundColor: activeTab === 'saved' ? 'rgba(255,255,255,0.2)' : `${colors.primary}20` }} className="ml-2 px-2 py-0.5 rounded-full">
                  <Text className="text-[9px] font-black" style={{ color: activeTab === 'saved' ? '#ffffff' : colors.primary }}>{savedItems.length}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {loading && circulars.length === 0 ? (
          <CircularSkeleton showHero={false} />
        ) : (
          <>
            {activeTab === 'all' && isVerified && (
              <View className="mb-8">
                <View className="flex-row items-center justify-between">
                  <Text className="text-[10px] font-black uppercase tracking-[4px] opacity-40" style={{ color: colors.textMuted }}>
                    Official Circulars
                  </Text>
                  <View className="h-[1px] flex-1 ml-4 opacity-10" style={{ backgroundColor: colors.textMuted }} />
                </View>
              </View>
            )}

            {activeTab === 'saved' && savedItems.length > 0 && (
              <View className="mb-10 p-6 rounded-[32px] bg-blue-500/5 border border-blue-500/10 flex-row items-center">
                <View className="p-3 rounded-2xl bg-blue-500/20">
                  <Ionicons name="bookmark" size={20} color="#3b82f6" />
                </View>
                <View className="ml-5 flex-1">
                  <Text className="text-[10px] font-black uppercase tracking-wider text-blue-500 mb-1">Storage Status</Text>
                  <Text className="text-[10px] font-medium leading-4 opacity-80" style={{ color: colors.text }}>
                    These circulars are pinned to your local device for instant offline viewing.
                  </Text>
                </View>
              </View>
            )}

            {(activeTab === 'all' ? circulars : savedItems).length === 0 ? renderEmptyState() : (
              (activeTab === 'all' ? circulars : savedItems).map((item, index) => (
                <React.Fragment key={item._id || item.id || `circular_${index}`}>
                  <View className="mb-6">
                    <CircularItem
                      item={item}
                      index={index}
                      activeTab={activeTab}
                      isSaved={isItemSaved(item.pdfUrl)}
                      onPress={handlePress}
                      onShare={handleShare}
                      onSave={handleSave}
                      onRemove={removeItem}
                    />
                  </View>

                  {index === 2 && activeTab === 'all' && (
                    <View className="mb-10">
                      <NativeAd />
                    </View>
                  )}
                  {index === 4 && activeTab === 'all' && (
                    <View className="mb-10">
                      <AdaptiveBannerAd />
                    </View>
                  )}
                </React.Fragment>
              ))
            )}
          </>
        )}
      </ScrollView>

      {/* 💎 Premium Unlocking Modal */}
      <EliteModal
        visible={showPremiumModal}
        onClose={() => setShowPremiumModal(false)}
        onConfirm={() => {
          setShowPremiumModal(false);
          navigation.navigate('Support' as any);
        }}
        title="Scholar Elite"
        message="This academic circular is reserved for Elite members. Support the app to unlock all premium archives."
        confirmText="UNLOCK ELITE"
        type="confirm"
      />

      {/* 🔔 Generic App Alert */}
      <EliteModal
        visible={alertConfig.visible}
        onClose={() => setAlertConfig({ ...alertConfig, visible: false })}
        title={alertConfig.title}
        message={alertConfig.message}
        type={alertConfig.type}
      />
    </View>
  );
}
