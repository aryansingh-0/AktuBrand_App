import AsyncStorage from '@react-native-async-storage/async-storage';
import axios, { InternalAxiosRequestConfig } from 'axios';
import { DeviceEventEmitter } from '../utils/eventEmitter';

// 🛡️ Elite Proxy Configuration
// Replace this with your actual Cloudflare Worker URL
const SHIELD_URL = 'https://app.aktubrand.workers.dev';

const API_BASE_URL = `${SHIELD_URL}/notifications`;
const RESULT_API_URL = `${SHIELD_URL}/results/api/result`;
const CIRCULAR_API_URL = `${SHIELD_URL}/circulars/api/notification`;

import { triggerGlobalOfflineModal } from '../context/UIContext';
import { registerForPushNotificationsAsync } from './notifications';

// 🛡️ Helper to ensure connectivity before API calls
async function ensureConnected() {
  if (__DEV__) return; // Skip in dev

  // 🛡️ Lightweight native-free check (works without extra packages)
  try {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), 5000);
    const response = await fetch('https://1.1.1.1', {
      method: 'HEAD',
      signal: controller.signal
    } as any);
    clearTimeout(id);
    if (!response.ok && response.status !== 405) {
      throw new Error('Offline');
    }
  } catch (err) {
    triggerGlobalOfflineModal();
    throw new Error('No internet connection. Please check your network settings.');
  }
}

// Lazy device token getter (can't use top-level await in RN)
let _cachedDeviceToken: string | null = null;
async function getDeviceToken(): Promise<string | null> {
  if (_cachedDeviceToken) return _cachedDeviceToken;
  try {
    // 🎯 Use the helper with requestIfNeeded=false to avoid interrupting login
    const token = await registerForPushNotificationsAsync(false);
    if (token) {
      _cachedDeviceToken = token;
      return _cachedDeviceToken;
    }
    return 'fallback_token';
  } catch (err: any) {
    console.warn('[PushToken] API Fetch Failed:', err.message);
    return 'fallback_token';
  }
}

// 🚀 Core Axios Instance
const apiClient = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 🔐 Secure Auth & Token Interceptor
apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    await ensureConnected();
    try {
      const userData = await AsyncStorage.getItem('@user');
      if (userData) {
        const { token } = JSON.parse(userData);
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }
    } catch (e) {
      console.error('API Context Fetch Error:', e);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 🛡️ Global Error Response Interceptor
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const errMsg = (error.response?.data?.message || error.response?.data?.error || error.message || '').toLowerCase();
    if (errMsg.includes('invalid token')) {
      DeviceEventEmitter.emit('FORCE_LOGOUT', { reason: 'INVALID_TOKEN' });
    } else if (errMsg.includes('user not found') || errMsg.includes('user not found')) {
      DeviceEventEmitter.emit('FORCE_LOGOUT', { reason: 'USER_NOT_EXIST' });
    }
    return Promise.reject(error);
  }
);


export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  [key: string]: any;
}

export const checkResult = async (rollNo: string, captchaToken?: string): Promise<any> => {
  await ensureConnected();
  try {
    const authData = await AsyncStorage.getItem('@user');
    if (!authData) throw new Error('User not authenticated');
    const { userId, token } = JSON.parse(authData);
    const response = await axios.post(RESULT_API_URL, {
      rollNo: rollNo,
      userId: userId
    }, {
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
        "cf-turnstile-response": captchaToken || '',
      },
      withCredentials: true,
      timeout: 60000
    }); 
    return response.data;
  } catch (error: any) {
    const errMsg = (error.response?.data?.message || error.response?.data?.error || error.message || '').toLowerCase();
    if (errMsg.includes('invalid token')) {
      DeviceEventEmitter.emit('FORCE_LOGOUT', { reason: 'INVALID_TOKEN' });
    } else if (errMsg.includes('user not found') || errMsg.includes('user not exist')) {
      DeviceEventEmitter.emit('FORCE_LOGOUT', { reason: 'USER_NOT_EXIST' });
    }
    throw new Error(error.response?.data?.message || error.message);
  }
};

// 🏰 Elite Auth Extensions
export const loginUser = async (email: string, password: string, device: string = 'Mobile App', captchaToken?: string): Promise<any> => {
  try {
    const Device_Token = await getDeviceToken();
    const response = await apiClient.post(`/auth/app/login`, {
      email,
      password,
      platform: device,
      Device_Token
    }, {
      headers: {
        'cf-turnstile-response': captchaToken || '',
      }
    });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Login failed');
  }
};

export const signupUser = async (name: string, email: string, password: string, captchaToken?: string): Promise<any> => {
  try {
    const Device_Token = await getDeviceToken();
    const response = await apiClient.post(`/auth/app/signup`, {
      name,
      email,
      password,
      Device_Token
    }, {
      headers: {
        'cf-turnstile-response': captchaToken || '',
      }
    });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Signup failed');
  }
};

export const registerUser = signupUser; // Alias for compatibility

export const verifyOTP = async (email: string, otp: string, captchaToken?: string): Promise<any> => {
  try {
    const response = await apiClient.post(`/auth/app/verify-otp`, { email, otp }, {
      headers: { 'cf-turnstile-response': captchaToken || '' }
    });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Verification failed');
  }
};

export const resendOTP = async (email: string, captchaToken?: string): Promise<any> => {
  try {
    const response = await apiClient.post(`/auth/app/resend-otp`, { email }, {
      headers: { 'cf-turnstile-response': captchaToken || '' }
    });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Resend failed');
  }
};

export const forgotPassword = async (email: string, captchaToken?: string): Promise<any> => {
  try {
    const response = await apiClient.post(`/auth/app/forgot-password`, { email }, {
      headers: { 'cf-turnstile-response': captchaToken || '' }
    });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Request failed');
  }
};

export const resetPassword = async (email: string, otp: string, password: string, captchaToken?: string): Promise<any> => {
  try {
    const response = await apiClient.post(`/auth/app/reset-password`, { email, otp, password }, {
      headers: { 'cf-turnstile-response': captchaToken || '' }
    });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || 'Reset failed');
  }
};

export const updatePushToken = async (token: string, captchaToken?: string): Promise<any> => {
  if (!token) {
    console.warn('No token provided for sync');
    return null;
  }
  try {
    const response = await apiClient.post(`/user/app/update-token`, { Device_Token: token }, {
      headers: { 'cf-turnstile-response': captchaToken || '' }
    });

    return response.data;
  } catch (error: any) {
    console.warn('Failed to sync push token with server');
    return null;
  }
};

export const getCirculars = async (captchaToken?: string): Promise<any[]> => {
  await ensureConnected();
  try {
    // Add cache buster to ensure we get the absolute latest data from the server
    const response = await axios.get(`${CIRCULAR_API_URL}?t=${Date.now()}`, {
      headers: {
        "cf-turnstile-response": captchaToken || '',
      },
      timeout: 15000
    });
    if (response.data?.success) {
      return response.data.data;
    }
    return [];
  } catch (error) {
    console.warn('Failed to fetch circulars:', error);
    return [];
  }
};
