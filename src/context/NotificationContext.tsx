import React, { createContext, useContext, useEffect, useState, useCallback, useMemo, useRef, ReactNode } from 'react';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Linking, Alert, AppState } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { registerForPushNotificationsAsync } from '../services/notifications';
import { updatePushToken } from '../services/api';
import { showInterstitialAd } from '../services/ads';
import { useAuth } from './AuthContext';

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  data: any;
  receivedAt: number;
  read: boolean;
}

const MAX_NOTIFICATIONS = 50; // Increased limit

interface NotificationContextType {
  notifications: AppNotification[];
  unreadCount: number;
  isPermissionGranted: boolean;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  removeNotification: (id: string) => Promise<void>;
  clearNotifications: () => Promise<void>;
  requestPermissionAndGetToken: () => Promise<string | null>;
  addNotification: (title: string, body: string, data: any) => Promise<void>;
  toggleNotifications: (enabled: boolean) => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider = ({ children }: { children: ReactNode }) => {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [isPermissionGranted, setIsPermissionGranted] = useState(false);
  const { user } = useAuth();
  const navigation = useNavigation<any>();

  // Load notifications and permissions
  useEffect(() => {
    const init = async () => {
      try {
        const stored = await AsyncStorage.getItem('@notifications');
        if (stored) {
          setNotifications(JSON.parse(stored).slice(0, MAX_NOTIFICATIONS));
        }

        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        setIsPermissionGranted(existingStatus === 'granted');

        // ✅ "First Start" Permission Request
        const hasAskedOnce = await AsyncStorage.getItem('@has_asked_notifications');
        if (!hasAskedOnce && !existingStatus.startsWith('granted')) {
          // Wrap in timeout to prevent blocking the main thread during login transition
          setTimeout(async () => {
            try {
              const token = await registerForPushNotificationsAsync();
              if (token) {
                setIsPermissionGranted(true);
                if (user?.token) await updatePushToken(token);
              }
              await AsyncStorage.setItem('@has_asked_notifications', 'true');
            } catch (e) {}
          }, 1000);
        } else if (user?.token && existingStatus === 'granted') {
          // Silent sync if already granted
          setTimeout(async () => {
            try {
              const token = await registerForPushNotificationsAsync();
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

  const toggleNotifications = useCallback(async (enabled: boolean) => {
    if (enabled) {
      const token = await registerForPushNotificationsAsync();
      if (token) {
        setIsPermissionGranted(true);
        if (user?.token) await updatePushToken(token);
      }
    } else {
      setIsPermissionGranted(false);
      // Inform backend to remove token (passing null/empty)
      if (user?.token) await updatePushToken('');
    }
  }, [user?.token]);

  // ✅ Manual trigger for UI-based permission requests
  const requestPermissionAndGetToken = useCallback(async () => {
    const token = await registerForPushNotificationsAsync();
    if (token) {
       setIsPermissionGranted(true);
       if (user?.token) await updatePushToken(token);
    }
    return token;
  }, [user?.token]);

  // ... (persistence logic same as before)
  // Persist notifications immediately when they change
  useEffect(() => {
    AsyncStorage.setItem('@notifications', JSON.stringify(notifications))
      .catch(err => console.error('Failed to save notifications', err));
  }, [notifications]);

  const handleNotificationResponse = useCallback((response: Notifications.NotificationResponse) => {
    const { title, body, data } = response.notification.request.content;
    const id = response.notification.request.identifier;

    // 💾 Persist to internal history immediately
    setNotifications(prev => {
      const exists = prev.find(n => n.id === id);
      if (exists) {
        return prev.map(n => (n.id === id ? { ...n, read: true } : n));
      }
      const newNotif: AppNotification = {
        id,
        title: title || 'New Notification',
        body: body || '',
        data: data || {},
        receivedAt: Date.now(),
        read: true,
      };
      const updated = [newNotif, ...prev].slice(0, MAX_NOTIFICATIONS);
      // Save to AsyncStorage explicitly to be safe
      AsyncStorage.setItem('@notifications', JSON.stringify(updated)).catch(() => {});
      return updated;
    });

    // 📋 Always navigate to the Notifications list first immediately
    navigation.navigate('Notifications');
  }, [navigation]);

  useEffect(() => {
    // 1. Handle notification appearing in foreground
    const foregroundSubscription = Notifications.addNotificationReceivedListener(notification => {
      const { title, body, data } = notification.request.content;
      const id = notification.request.identifier;
      
      setNotifications(prev => {
        if (prev.some(n => n.id === id)) return prev;
        const newNotif: AppNotification = {
          id,
          title: title || 'New Notification',
          body: body || '',
          data: data || {},
          receivedAt: Date.now(),
          read: false,
        };
        return [newNotif, ...prev].slice(0, MAX_NOTIFICATIONS);
      });
    });

    // 2. Handle user tapping on notification
    const responseSubscription = Notifications.addNotificationResponseReceivedListener(response => {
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

    // 3. Handle App State changes to refresh notifications list
    const appStateSubscription = AppState.addEventListener('change', async (nextAppState) => {
      if (nextAppState === 'active') {
        try {
          const stored = await AsyncStorage.getItem('@notifications');
          if (stored) {
            setNotifications(JSON.parse(stored).slice(0, MAX_NOTIFICATIONS));
          }
        } catch (err) {}
      }
    });

    return () => {
      foregroundSubscription.remove();
      responseSubscription.remove();
      appStateSubscription.remove();
    };
  }, [navigation, handleNotificationResponse]);

  const markAsRead = useCallback(async (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  }, []);

  const markAllAsRead = useCallback(async () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, []);

  const removeNotification = useCallback(async (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const addNotification = useCallback(async (title: string, body: string, data: any) => {
    const newNotif: AppNotification = {
      id: `manual_${Date.now()}`,
      title,
      body,
      data,
      receivedAt: Date.now(),
      read: false,
    };
    setNotifications(prev => [newNotif, ...prev].slice(0, MAX_NOTIFICATIONS));
  }, []);

  const clearNotifications = useCallback(async () => {
    setNotifications([]);
    await AsyncStorage.removeItem('@notifications');
  }, []);

  const unreadCount = useMemo(() => notifications.filter(n => !n.read).length, [notifications]);

  const value = useMemo(() => ({
    notifications,
    unreadCount,
    isPermissionGranted,
    markAsRead,
    markAllAsRead,
    removeNotification,
    clearNotifications,
    requestPermissionAndGetToken,
    addNotification,
    toggleNotifications
  }), [notifications, unreadCount, isPermissionGranted, markAsRead, markAllAsRead, removeNotification, clearNotifications, requestPermissionAndGetToken, addNotification, toggleNotifications]);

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
