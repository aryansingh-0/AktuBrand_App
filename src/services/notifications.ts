import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

const BACKGROUND_NOTIFICATION_TASK = 'BACKGROUND-NOTIFICATION-TASK';

// 🛠️ Safe TaskManager loading
let TaskManager: any = null;
try {
  TaskManager = require('expo-task-manager');
} catch (e) {

}

// 🛠️ Background Notification Handler
const startBackgroundTask = async () => {
  try {
    if (!TaskManager || !TaskManager.isAvailableAsync) return;
    
    const isAvailable = await TaskManager.isAvailableAsync();
    if (!isAvailable) return;

    const isRegistered = await TaskManager.isTaskRegisteredAsync(BACKGROUND_NOTIFICATION_TASK);
    if (!isRegistered) {
      await Notifications.registerTaskAsync(BACKGROUND_NOTIFICATION_TASK);
    }
  } catch (err) {
    console.warn('[Notifications] Background task registration failed:', err);
  }
};

// Define the background task if TaskManager is available
if (TaskManager && typeof TaskManager.defineTask === 'function') {
  try {
    TaskManager.defineTask(BACKGROUND_NOTIFICATION_TASK, async ({ data, error }: any) => {
      if (error) {
        console.error('Background Notification Task Error:', error);
        return;
      }

      if (data) {
        try {
          const { notification } = data;
          const { title, body, data: customData } = notification.request.content;
          const id = notification.request.identifier;

          const stored = await AsyncStorage.getItem('@notifications');
          let notifications = stored ? JSON.parse(stored) : [];

          // 🛡️ Deduplication check
          const exists = notifications.some((n: any) => n.id === id);
          
          if (!exists) {
            const newNotif = {
              id: id || `bg_${Date.now()}`,
              title: title || 'New Update',
              body: body || '',
              data: customData || {},
              receivedAt: Date.now(),
              read: false,
            };

            // Limit to 50 notifications to prevent storage bloat
            notifications = [newNotif, ...notifications].slice(0, 50);
            await AsyncStorage.setItem('@notifications', JSON.stringify(notifications));

          }
        } catch (err) {
          console.error('Background saving failed:', err);
        }
      }
    });

    // Try to register the task
    startBackgroundTask();
  } catch (e) {
    console.warn('[Notifications] Failed to define background task:', e);
  }
}

// 🔔 Global Notification Handler
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

// 🛡️ Request Permissions & Register
export async function registerForPushNotificationsAsync(requestIfNeeded: boolean = true): Promise<string | null> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#c5a059',
    });
  }

  // 1. Check/Request Permissions
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  
  if (existingStatus !== 'granted' && requestIfNeeded) {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    // Only show alert if explicitly requested and denied
    if (requestIfNeeded && !__DEV__) {
      const { Alert, Linking } = require('react-native');
      Alert.alert(
        'Notifications Disabled',
        'Please enable notifications in your settings to receive important updates and alerts.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open Settings', onPress: () => Linking.openSettings() },
        ]
      );
    }
    console.warn('Push notification permissions denied.');
    return null;
  }

  // 2. Try to get Real Token
  if (Device.isDevice) {
    try {
      const projectId =
        Constants?.expoConfig?.extra?.eas?.projectId || Constants?.easConfig?.projectId;

      if (!projectId) {
        console.warn('⚠️ No projectId found for Push Notifications.');
      } else {
        // Expo Go cannot get a real token
        if (Constants.appOwnership === 'expo') {

        } else {
          try {
            // 🎯 Get the NATIVE Device Token (FCM for Android, APNs for iOS)
            // This allows sending notifications directly via Firebase/Apple without Expo's servers.
            const token = (await Notifications.getDevicePushTokenAsync()).data;
            return token;
          } catch (tokenErr) {
            console.warn('Native device token error:', tokenErr);
          }
        }
      }
    } catch (e: any) {
      console.warn('Real push token retrieval failed:', e.message);
    }
  }


  return null;
}

// 🚀 Send Local Custom Notification
export async function sendLocalNotification(
  title: string,
  body: string,
  data: Record<string, any> = {}
) {
  await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      data,
      color: '#c5a059',
      sound: true,
    },
    trigger: null,
  });
}
