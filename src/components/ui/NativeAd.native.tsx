import React, { useRef } from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { AD_UNIT_IDS, isAdsAvailable } from '../../services/ads';

// 🛡️ Safely import native ad components — if ANY are undefined, disable native ads entirely
let NativeAdView: any = null;
let CallToActionView: any = null;
let IconView: any = null;
let HeadlineView: any = null;
let TaglineView: any = null;
let TestIds: any = { NATIVE: '' };

try {
  const adsModule = require('react-native-google-mobile-ads');
  NativeAdView = adsModule.NativeAdView;
  CallToActionView = adsModule.CallToActionView;
  IconView = adsModule.IconView;
  HeadlineView = adsModule.HeadlineView;
  TaglineView = adsModule.TaglineView;
  TestIds = adsModule.TestIds || { NATIVE: '' };


} catch (e) {
  console.warn('[NativeAd] Failed to import native ad components:', e);
}

export const HasNativeAd = !!(NativeAdView && CallToActionView && IconView && HeadlineView && TaglineView);


export default function NativeAd() {
  const { colors } = useTheme();
  const nativeAdViewRef = useRef<any>(null);

  // 🛡️ Triple safety: check availability, component existence, and catch any render errors
  if (!isAdsAvailable || !HasNativeAd) return null;

  const useTestAds = __DEV__;
  const testAdId = TestIds.NATIVE || TestIds.NATIVE_ADVANCED || 'ca-app-pub-3940256099942544/2247696110';
  const adUnitId = useTestAds ? testAdId : AD_UNIT_IDS.NATIVE;



  try {
    return (
      <View 
        className="mb-4"
      >
        <View
          className="p-5 rounded-3xl border"
          style={{ 
            backgroundColor: colors.surface,
            borderColor: colors.border,
            elevation: 3,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.15,
            shadowRadius: 8,
          }}
        >
          <NativeAdView
            ref={nativeAdViewRef}
            adUnitID={adUnitId}
            onAdFailedToLoad={(error: any) => {}}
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
                <Text className="text-[9px] font-black uppercase tracking-widest" style={{ color: colors.textMuted }}>
                  Sponsored
                </Text>
              </View>
              {/* Ad Badge */}
              <View
                style={{
                  paddingHorizontal: 6,
                  paddingVertical: 2,
                  borderWidth: 1,
                  borderRadius: 6,
                  borderColor: colors.primary,
                }}
              >
                <Text style={{ fontSize: 8, color: colors.primary, fontWeight: '900', letterSpacing: 1 }}>AD</Text>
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
        </View>
      </View>
    );
  } catch (e) {
    console.warn('[NativeAd] Render error:', e);
    return null;
  }
}
