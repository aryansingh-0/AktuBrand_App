import React from 'react';
import { View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { AD_UNIT_IDS, isAdsAvailable } from '../../services/ads';

// 🛡️ Safe dynamic imports to prevent displayName crashes
let BannerAd: any = null;
let BannerAdSize: any = null;
let TestIds: any = { BANNER: '' };

try {
  const adsModule = require('react-native-google-mobile-ads');
  BannerAd = adsModule.BannerAd;
  BannerAdSize = adsModule.BannerAdSize;
  TestIds = adsModule.TestIds || { BANNER: '' };
} catch (e) {
  console.warn('[AdaptiveBannerAd] Failed to import:', e);
}

export default function AdaptiveBannerAd() {
  const { colors } = useTheme();

  if (!isAdsAvailable || !BannerAd || !BannerAdSize) return null;

  const useTestAds = __DEV__;

  try {
    return (
      <View
        className="items-center justify-center py-2"
        style={{ backgroundColor: 'transparent' }}
      >
        <BannerAd
          unitId={useTestAds ? TestIds.BANNER : AD_UNIT_IDS.BANNER}
          size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
          requestOptions={{
            requestNonPersonalizedAdsOnly: true,
          }}
          onAdFailedToLoad={(error: any) => {}}
        />
      </View>
    );
  } catch (e) {
    console.warn('[AdaptiveBannerAd] Render error:', e);
    return null;
  }
}
