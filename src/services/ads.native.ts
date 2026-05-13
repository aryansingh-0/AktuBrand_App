import mobileAds, { 
  InterstitialAd, 
  RewardedAd, 
  TestIds, 
  AdEventType, 
  RewardedAdEventType 
} from 'react-native-google-mobile-ads';
import { Platform, NativeModules } from 'react-native';

export let isAdsAvailable = true;
export let isAdBlockerDetected = false;

let interstitial: any = null;
let rewarded: any = null;

export const AD_UNIT_IDS = {
  INTERSTITIAL: "ca-app-pub-2404358914933411/8477972030",
  BANNER: "ca-app-pub-2404358914933411/8954590542",
  REWARDED: "ca-app-pub-2404358914933411/6192695839",
  NATIVE: "ca-app-pub-2404358914933411/5925813937",
};

// Only use Test IDs in development
const useTestAds = __DEV__;

const getInterstitialId = () => useTestAds ? TestIds.INTERSTITIAL : AD_UNIT_IDS.INTERSTITIAL;
const getRewardedId = () => useTestAds ? TestIds.REWARDED : AD_UNIT_IDS.REWARDED;

export const checkAdBlocker = async (): Promise<boolean> => {
  try {
    // Try to fetch a script that is almost always blocked by adblockers/DNS
    const response = await fetch('https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js', {
      method: 'HEAD',
      mode: 'no-cors',
      cache: 'no-store',
    });
    return false;
  } catch (error) {
    console.warn('[Ads] Ad-blocker detected via network check');
    return true;
  }
};

export const initializeAds = async () => {
  try {

    await mobileAds().setRequestConfiguration({
      // 🔇 Ensure all video ads start muted to prevent user annoyance
      videoOptions: {
        startMuted: true,
      },
    });

    await mobileAds().initialize();
    
    const adId = getInterstitialId();
    const rewardId = getRewardedId();



    if (typeof (InterstitialAd as any).createForAdRequest === 'function') {
      interstitial = (InterstitialAd as any).createForAdRequest(adId, { requestNonPersonalizedAdsOnly: true });
    } else {
      interstitial = (InterstitialAd as any).createForAdUnit(adId, { requestNonPersonalizedAdsOnly: true });
    }

    if (typeof (RewardedAd as any).createForAdRequest === 'function') {
      rewarded = (RewardedAd as any).createForAdRequest(rewardId, { requestNonPersonalizedAdsOnly: true });
    } else {
      rewarded = (RewardedAd as any).createForAdUnit(rewardId, { requestNonPersonalizedAdsOnly: true });
    }

    // Set up global listeners for the first load
    interstitial.addAdEventListener(AdEventType.LOADED, () => {});
    interstitial.addAdEventListener(AdEventType.ERROR, (err: any) => console.warn('[Ads] Interstitial Load Error ❌:', err));

    // Initial load

    interstitial.load();
    rewarded.load();
    
    isAdsAvailable = true;
  } catch (error) {
    console.error('[Ads] Initialization failed ❌:', error);
    isAdsAvailable = false;
  }
};

export const showInterstitialAd = (onAdClosed: () => void) => {

  if (!isAdsAvailable || !interstitial) {
    onAdClosed();
    return;
  }

  // If already loaded, show immediately and return
  if (interstitial.loaded) {

    
    let unsubscribeClosed: () => void;
    let unsubscribeError: () => void;

    const onClosed = () => {
      if (unsubscribeClosed) unsubscribeClosed();
      if (unsubscribeError) unsubscribeError();
      interstitial.load();
      onAdClosed();
    };

    const onError = (err: any) => {
      console.warn('[Ads] Interstitial show error:', err);
      if (unsubscribeClosed) unsubscribeClosed();
      if (unsubscribeError) unsubscribeError();
      interstitial.load();
      onAdClosed();
    };

    unsubscribeClosed = interstitial.addAdEventListener(AdEventType.CLOSED, onClosed);
    unsubscribeError = interstitial.addAdEventListener(AdEventType.ERROR, onError);

    try {
      interstitial.show();
      return;
    } catch (error) {
      console.warn('[Ads] Failed to show:', error);
      onAdClosed();
      return;
    }
  }

  // If NOT loaded, trigger load and proceed (Don't wait 5s anymore, user finds it slow)

  interstitial.load();
  onAdClosed();
};

export const showRewardedAd = (onEarnReward: () => void, onAdClosed: () => void) => {

  if (!isAdsAvailable || !rewarded || !rewarded.loaded) {
    console.warn('[Ads] showRewardedAd aborted: Not ready');
    if (rewarded && !rewarded.loaded) rewarded.load();
    onAdClosed();
    return;
  }

  const unsubscribeEarned = rewarded.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => {

    onEarnReward();
  });

  const unsubscribeClosed = rewarded.addAdEventListener(AdEventType.CLOSED, () => {

    unsubscribeEarned();
    unsubscribeClosed();
    unsubscribeError();
    rewarded.load();
    onAdClosed();
  });

  const unsubscribeError = rewarded.addAdEventListener(AdEventType.ERROR, (err: any) => {
    console.warn('[Ads] Rewarded Ad Error:', err);
    unsubscribeEarned();
    unsubscribeClosed();
    unsubscribeError();
    rewarded.load();
    onAdClosed();
  });

  try {
    rewarded.show();
  } catch (error) {
    console.warn('[Ads] Failed to show rewarded:', error);
    unsubscribeEarned();
    unsubscribeClosed();
    unsubscribeError();
    onAdClosed();
  }
};

export const preloadAd = () => {
  if (isAdsAvailable) {

    if (interstitial && !interstitial.loaded) interstitial.load();
    if (rewarded && !rewarded.loaded) rewarded.load();
  }
};
