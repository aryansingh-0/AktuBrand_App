// 🛡️ FALLBACK AD SERVICE (Dummies for Expo Go / Non-Native)
export const isAdsAvailable = false;
export const isAdBlockerDetected = false;

export const initializeAds = async () => {

};

export const showInterstitialAd = (onAdClosed: () => void) => {
  onAdClosed();
};

export const showRewardedAd = (onEarnReward: () => void, onAdClosed: () => void) => {
  onAdClosed();
};

export const preloadAd = () => {};

export const AD_UNIT_IDS = {
  INTERSTITIAL: "ca-app-pub-2404358914933411/8477972030",
  BANNER: "ca-app-pub-2404358914933411/8954590542",
  REWARDED: "ca-app-pub-2404358914933411/6192695839",
  NATIVE: "ca-app-pub-2404358914933411/5925813937",
};
