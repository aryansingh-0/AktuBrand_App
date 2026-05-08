import { Platform } from 'react-native';

/**
 * 📊 Elite Analytics Service with Smart Safety Switch
 * Automatically detects if the native Firebase module is available.
 * Falls back to console logging in development/Expo Go to prevent crashes.
 */

const getAnalytics = () => {
  try {
    if (Platform.OS === 'web') return null;
    // Use dynamic require to prevent top-level native module crashes
    const analyticsModule = require('@react-native-firebase/analytics').default;
    return analyticsModule();
  } catch (e) {
    // This catches the "Native module not found" error during development
    return null;
  }
};

const firebaseAnalytics = getAnalytics();

export const trackScreenView = async (screenName: string, screenClass?: string) => {
  try {
    if (!firebaseAnalytics) {

      return;
    }
    await firebaseAnalytics.logScreenView({
      screen_name: screenName,
      screen_class: screenClass || screenName,
    });
  } catch (error) {
    console.warn('[Analytics] Failed to log screen view:', error);
  }
};

export const trackEvent = async (eventName: string, params: object = {}) => {
  try {
    if (!firebaseAnalytics) {

      return;
    }
    await firebaseAnalytics.logEvent(eventName, params);
  } catch (error) {
    console.warn('[Analytics] Failed to log event:', error);
  }
};

export const trackUserLogin = async (method: string) => {
  try {
    if (!firebaseAnalytics) {

      return;
    }
    await firebaseAnalytics.logLogin({ method });
  } catch (error) {
    console.warn('[Analytics] Failed to log login:', error);
  }
};

export const setUserId = async (id: string | null) => {
  try {
    if (!firebaseAnalytics) {

      return;
    }
    await firebaseAnalytics.setUserId(id);
  } catch (error) {
    console.warn('[Analytics] Failed to set user id:', error);
  }
};
