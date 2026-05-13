import React, { createContext, useContext, useEffect, useState, useCallback, useMemo, useRef, ReactNode } from 'react';
import { Linking } from 'react-native';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { registerForPushNotificationsAsync } from '../services/notifications';
import { navigate } from '../services/navigation';
import { updatePushToken } from '../services/api';
import { useAuth } from './AuthContext';

interface NotificationContextType {
  isPermissionGranted: boolean;
  requestPermissionAndGetToken: (captchaToken?: string) => Promise<string | null>;
  toggleNotifications: (enabled: boolean, captchaToken?: string) => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

// 🛡️ Global background state for notification permissions
let globalNotificationPermission = true;

// 🛡️ Global Notification Handler: Registered immediately so background/killed notifications work reliably
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: globalNotificationPermission,
    shouldPlaySound: globalNotificationPermission,
    shouldSetBadge: globalNotificationPermission,
  }),
});

export const NotificationProvider = ({ children }: { children: ReactNode }) => {
  const [isPermissionGranted, setIsPermissionGranted] = useState(false);
  const { user } = useAuth();

  // Load permissions
  useEffect(() => {
    const init = async () => {
      try {
        // ✅ Check existing status only
        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        setIsPermissionGranted(existingStatus === 'granted');

        if (user?.token && existingStatus === 'granted') {
          // Silent sync if already granted
          setTimeout(async () => {
            try {
              const token = await registerForPushNotificationsAsync(false);
              if (token) await updatePushToken(token);
            } catch (e) {}
          }, 2000);
        }
      } catch (err) {
        console.error('Failed to init notifications', err);
      }
    };
    init();
  }, [user?.token]);

  const toggleNotifications = useCallback(async (enabled: boolean, captchaToken?: string) => {
    if (enabled) {
      // Pass true here because the user is explicitly trying to enable it in the UI
      const token = await registerForPushNotificationsAsync(true);
      if (token) {
        setIsPermissionGranted(true);
        if (user?.token) await updatePushToken(token, captchaToken);
      }
    } else {
      setIsPermissionGranted(false);
      // Inform backend to remove token (passing null/empty)
      if (user?.token) await updatePushToken('', captchaToken);
    }
  }, [user?.token]);

  // ✅ Manual trigger for UI-based permission requests
  const requestPermissionAndGetToken = useCallback(async (captchaToken?: string) => {
    const token = await registerForPushNotificationsAsync(true);
    if (token) {
       setIsPermissionGranted(true);
       if (user?.token) await updatePushToken(token, captchaToken);
    }
    return token;
  }, [user?.token]);

  const permissionRef = useRef(isPermissionGranted);
  useEffect(() => {
    permissionRef.current = isPermissionGranted;
    globalNotificationPermission = isPermissionGranted;
  }, [isPermissionGranted]);

  const handleNotificationResponse = useCallback((response?: Notifications.NotificationResponse) => {
    if (!response) return;

    const data = response.notification.request.content.data;
    const link = data?.link || data?.url;

    if (link && typeof link === 'string') {
      const isFMS = link.startsWith('http://fms.aktu.ac.in') || link.startsWith('https://fms.aktu.ac.in');
      
      if (isFMS) {
        navigate('Main', { screen: 'CircularTab', params: { refresh: true } });
      } else {
        // External links go to browser
        Linking.openURL(link).catch(e => console.error("Could not open URL", e));
      }
    }
    // If no link is provided, we stay on the current screen (usually Home)
    // and don't force-navigate to Circulars.
  }, []);

  useEffect(() => {
    // 2. Handle user tapping on notification (foreground or background)
    const responseSubscription = Notifications.addNotificationResponseReceivedListener((response) => {
      handleNotificationResponse(response);
    });

    // 🚀 Handle notification that opened the app while it was closed
    const checkInitialNotification = async () => {
      const response = await Notifications.getLastNotificationResponseAsync();
      if (response) {
        handleNotificationResponse(response);
      }
    };
    checkInitialNotification();

    return () => {
      responseSubscription.remove();
    };
  }, [handleNotificationResponse]);

  const value = useMemo(() => ({
    isPermissionGranted,
    requestPermissionAndGetToken,
    toggleNotifications
  }), [isPermissionGranted, requestPermissionAndGetToken, toggleNotifications]);

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};
