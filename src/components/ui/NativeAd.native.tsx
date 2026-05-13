import React, { useRef, useState } from 'react';
import { View, Text, Platform } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { AD_UNIT_IDS, isAdsAvailable } from '../../services/ads';

// 🛡️ Import native ad components directly from the package
import NativeAdView, {
  CallToActionView,
  IconView,
  HeadlineView,
  TaglineView,
  TestIds
} from 'react-native-google-mobile-ads';

export const HasNativeAd = !!(NativeAdView && CallToActionView && IconView && HeadlineView && TaglineView);

export default function NativeAd() {
  const { colors, theme } = useTheme();
  const nativeAdViewRef = useRef<any>(null);
  const [adError, setAdError] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // 🛡️ Triple safety: check availability, component existence, and catch any render errors
  if (!isAdsAvailable || !HasNativeAd) {
    if (__DEV__) console.warn('[NativeAd] Ads disabled: isAdsAvailable=' + isAdsAvailable + ', HasNativeAd=' + HasNativeAd);
    return null;
  }

  if (adError && !__DEV__) return null;

  const useTestAds = __DEV__;
  const testAdId = TestIds.NATIVE || 'ca-app-pub-3940256099942544/2247696110';
  const adUnitId = useTestAds ? testAdId : AD_UNIT_IDS.NATIVE;

  return (
    <View className="mb-4">
      <View
        className="p-5 rounded-3xl border overflow-hidden"
        style={{ 
          backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.01)',
          borderColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
          minHeight: isLoaded ? 100 : 0,
        }}
      >
        <NativeAdView
          ref={nativeAdViewRef}
          adUnitID={adUnitId}
          onAdLoaded={() => {
            setIsLoaded(true);
            setAdError(null);
          }}
          onAdFailedToLoad={(error: any) => {
            console.warn('[NativeAd] Failed to load ❌:', error);
            setAdError(error.message);
          }}
        >
          {/* Header row — matches circular card layout */}
          <View className="flex-row items-center mb-4">
            <View 
              className="h-10 w-10 rounded-full items-center justify-center overflow-hidden"
              style={{ backgroundColor: `${colors.primary}20` }}
            >
              <IconView style={{ width: 40, height: 40, borderRadius: 20 }} />
            </View>
            <View className="ml-4 flex-1">
              <HeadlineView
                style={{ color: colors.text, fontSize: 13, fontWeight: '700', lineHeight: 18 }}
                numberOfLines={2}
              />
              <View className="flex-row items-center mt-0.5">
                <View
                  style={{
                    paddingHorizontal: 5,
                    paddingVertical: 1,
                    borderWidth: 1,
                    borderRadius: 4,
                    borderColor: '#f59e0b',
                    marginRight: 8
                  }}
                >
                  <Text style={{ fontSize: 7, color: '#f59e0b', fontWeight: '900', letterSpacing: 0.5 }}>AD</Text>
                </View>
                <Text className="text-[9px] font-black uppercase tracking-widest" style={{ color: colors.textMuted }}>
                  Sponsored
                </Text>
              </View>
            </View>
          </View>

          {/* Description — matches circular title area */}
          <TaglineView
            style={{ color: colors.textMuted, fontSize: 12, lineHeight: 18, marginBottom: 16 }}
            numberOfLines={2}
          />

          {/* CTA Button — matches circular "Open Link" style */}
          <CallToActionView
            style={{
              backgroundColor: colors.primary,
              borderRadius: 16,
              height: 44,
              justifyContent: 'center',
              alignItems: 'center',
            }}
            textStyle={{
              color: '#fff',
              fontSize: 10,
              fontWeight: '900',
              textTransform: 'uppercase',
              letterSpacing: 2,
            }}
          />
        </NativeAdView>
        
        {adError && __DEV__ && (
          <View className="mt-2 p-2 bg-red-500/10 rounded-lg">
            <Text className="text-[8px] text-red-500 font-mono">Dev Error: {adError}</Text>
          </View>
        )}
      </View>
    </View>
  );
}
