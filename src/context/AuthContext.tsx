import React, { createContext, useState, useContext, useEffect, useCallback, useMemo, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DeviceEventEmitter } from '../utils/eventEmitter';
import { Alert } from 'react-native';
import { navigate } from '../services/navigation';

export interface User {
  id?: string;
  name?: string;
  email?: string;
  token?: string;
  [key: string]: any;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (userData: User) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (updates: Partial<User>) => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user profile is saved locally
    const checkProfile = async () => {
      try {
        const savedUser = await AsyncStorage.getItem('@user');
        if (savedUser) {
          const parsedUser = JSON.parse(savedUser);
          if (!parsedUser.gender) {
            parsedUser.gender = 'boy'; 
            await AsyncStorage.setItem('@user', JSON.stringify(parsedUser));
          }
          setUser(parsedUser);
        } else {
          setUser(null);
        }
      } catch (e) {
        console.error('Failed to load user profile', e);
      } finally {
        setLoading(false);
      }
    };
    checkProfile();
  }, []);

  // ✅ Sanitizer to prevent crashes from complex BSON/Date objects in server response
  const cleanseUserData = (data: any): User => {
    const clean: any = {};
    for (const key in data) {
      const val = data[key];
      if (val && typeof val === 'object' && val.toString) {
        // Handle ObjectId, Dates, etc. by converting to string
        const str = val.toString();
        // If it looks like "new ObjectId(...)", extract just the ID
        if (str.includes('ObjectId("')) {
           clean[key] = str.match(/"([^"]+)"/)?.[1] || str;
        } else {
           clean[key] = str;
        }
      } else {
        clean[key] = val;
      }
    }
    return clean;
  };

  const login = useCallback(async (userData: User) => {
    try {
      const safeData = cleanseUserData(userData);
      await AsyncStorage.setItem('@user', JSON.stringify(safeData));
      setUser(safeData);
    } catch (e) {
      console.error('Login Error:', e);
    }
  }, []);

  const updateUser = useCallback(async (updates: Partial<User>) => {
    setUser(prev => {
      if (!prev) return prev;
      const updatedUser = { ...prev, ...updates };
      // Fire-and-forget persistence (non-blocking)
      AsyncStorage.setItem('@user', JSON.stringify(updatedUser)).catch(e =>
        console.error('Update User Error:', e)
      );
      return updatedUser;
    });
  }, []);

  const logout = useCallback(async () => {
    try {
      await AsyncStorage.removeItem('@user');
      setUser(null);
    } catch (e) {
      console.error('Logout Error:', e);
    }
  }, []);

  // 🛡️ Global Force Logout Listener
  useEffect(() => {
    const subscription = DeviceEventEmitter.addListener('FORCE_LOGOUT', (payload) => {
      const reason = payload?.reason;
      let message = "Something went wrong, please login again.";
      
      if (reason === "USER_NOT_EXIST") {
         message = "User does not exist, please create an account.";
      } else if (reason === "INVALID_TOKEN") {
         message = "Invalid token or session expired. Please login again.";
      }

      Alert.alert(
        "Session Error",
        message,
        [
          {
            text: "Okay",
            onPress: async () => {
               await logout();
               
               // Give React Navigation time to switch to AuthNavigator
               setTimeout(() => {
                 if (reason === "USER_NOT_EXIST") {
                    navigate('Signup');
                 } else {
                    navigate('Login'); // Login is default, but just to be sure
                 }
               }, 100);
            }
          }
        ],
        { cancelable: false }
      );
    });

    return () => subscription.remove();
  }, [logout]);

  // ✅ Memoized value — only re-creates when user or loading actually changes
  const value = useMemo(
    () => ({ user, loading, login, logout, updateUser }),
    [user, loading, login, logout, updateUser]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
