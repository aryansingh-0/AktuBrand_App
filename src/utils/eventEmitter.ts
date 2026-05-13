import { NativeEventEmitter, NativeModules } from 'react-native';

// Global DeviceEventEmitter compatible with both Expo and bare React Native
export const DeviceEventEmitter = new NativeEventEmitter(NativeModules.UIManager);

