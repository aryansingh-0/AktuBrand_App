import AsyncStorage from '@react-native-async-storage/async-storage';
import axios, { InternalAxiosRequestConfig } from 'axios';
import * as Notifications from 'expo-notifications';

// 🛡️ Elite Proxy Configuration
// Replace this with your actual Cloudflare Worker URL
const SHIELD_URL = 'https://app.aktubrand.workers.dev'; 

const API_BASE_URL = `${SHIELD_URL}/notifications`;
const RESULT_API_URL = `${SHIELD_URL}/results/api/result`;
const CIRCULAR_API_URL = `${SHIELD_URL}/circulars/api/notification`;

import Constants from 'expo-constants';
import { registerForPushNotificationsAsync } from './notifications';

// Lazy device token getter (can't use top-level await in RN)
let _cachedDeviceToken: string | null = null;
async function getDeviceToken(): Promise<string | null> {
  if (_cachedDeviceToken) return _cachedDeviceToken;
  try {
    // 🎯 Use the helper that requests permissions and gets the NATIVE token
    const token = await registerForPushNotificationsAsync();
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


export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  [key: string]: any;
}

export const checkResult = async (rollNo: string, captchaToken?: string): Promise<any> => {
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
    const response = await apiClient.post(`/auth/app/update-token`, { Device_Token: token }, {
      headers: { 'cf-turnstile-response': captchaToken || '' }
    });
    return response.data;
  } catch (error: any) {
    console.warn('Failed to sync push token with server');
    return null;
  }
};

export const getCirculars = async (captchaToken?: string): Promise<any[]> => {
  try {
    const response = await axios.get(CIRCULAR_API_URL, {
      headers: {
        "cf-turnstile-response": captchaToken || '',
      },
      timeout: 10000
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
