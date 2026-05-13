import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { CardStyleInterpolators, createStackNavigator } from '@react-navigation/stack';
import * as NavigationBar from 'expo-navigation-bar';
import * as ScreenOrientation from 'expo-screen-orientation';
import { usePreventScreenCapture } from 'expo-screen-capture';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { Platform, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import "./global.css";


import { initializeAds, isAdBlockerDetected } from './src/services/ads';
import { navigationRef, setGlobalAppReady } from './src/services/navigation';


// 🔔 Notification initialization is handled by NotificationProvider internally



// Components
import Header from './src/components/ui/Header';
import InteractiveTabBar from './src/components/ui/InteractiveTabBar';
import LoadingScreen from './src/components/ui/LoadingScreen';
import AdBlockerModal from './src/components/ui/AdBlockerModal';

// Context
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { HeaderProvider } from './src/context/HeaderContext';
import { NotificationProvider } from './src/context/NotificationContext';
import { SavedProvider } from './src/context/SavedContext';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { UIProvider, setGlobalOfflineHandler, useUI } from './src/context/UIContext';

// Screens
import CheckResultScreen from './src/screens/CheckResultScreen';
import CircularsScreen from './src/screens/CircularsScreen';
import ContactDevScreen from './src/screens/ContactDevScreen';
import ForgotPasswordScreen from './src/screens/ForgotPasswordScreen';
import HomeScreen from './src/screens/HomeScreen';
import LoginScreen from './src/screens/LoginScreen';
import OTPVerifyScreen from './src/screens/OTPVerifyScreen';
import PDFViewerScreen from './src/screens/PDFViewerScreen';
import PrivacyScreen from './src/screens/PrivacyScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import PYQScreen from './src/screens/PYQScreen';
import ResetPasswordScreen from './src/screens/ResetPasswordScreen';
import ResultScreen from './src/screens/ResultScreen';
import SignupScreen from './src/screens/SignupScreen';

// Types
import {
  AuthStackParamList,
  AuthenticatedStackParamList,
  MainTabParamList,
  ResultStackParamList,
  RootStackParamList
} from './src/types/navigation';

// Diagnostic logs



const RootStack = createStackNavigator<RootStackParamList>();
const AuthStack = createStackNavigator<AuthStackParamList>();
const AppStack = createStackNavigator<AuthenticatedStackParamList>();
const ResultStack = createStackNavigator<ResultStackParamList>();
const Tab = createMaterialTopTabNavigator<MainTabParamList>();

const DarkTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: '#100c08',
    card: '#1a130c',
    text: '#f4f0ec',
    border: 'rgba(255,255,255,0.05)',
  },
};

const LightTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: '#f8fafc',
    card: '#ffffff',
    text: '#0f172a',
    border: '#e2e8f0',
  },
};

function ResultNavigator() {
  return (
    <ResultStack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
      }}
    >
      <ResultStack.Screen
        name="CheckResult"
        component={CheckResultScreen}
        options={{ title: 'Check Result' }}
      />
      <ResultStack.Screen
        name="Result"
        component={ResultScreen}
        options={{ title: 'Exam Result' }}
      />
    </ResultStack.Navigator>
  );
}



function MainTabs() {
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, paddingBottom: insets.bottom }}>
      <Tab.Navigator
        tabBarPosition="bottom"
        tabBar={(props) => <InteractiveTabBar {...props} />}
        screenOptions={{
          swipeEnabled: false,
          animationEnabled: false,
          lazy: true
        }}
      >
        <Tab.Screen
          name="HomeTab"
          component={HomeScreen}
          options={{ tabBarLabel: 'Home' }}
        />
        <Tab.Screen
          name="ResultTab"
          options={{ tabBarLabel: 'Result' }}
          component={ResultNavigator}
        />
        <Tab.Screen
          name="CircularTab"
          component={CircularsScreen}
          options={{ tabBarLabel: 'Circulars' }}
        />
        <Tab.Screen
          name="PYQTab"
          component={PYQScreen}
          options={{ tabBarLabel: 'PYQs' }}
        />
      </Tab.Navigator>
    </View>
  );
}


const AuthNavigator = React.memo(() => {
  return (
    <AuthStack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
      }}
    >
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Signup" component={SignupScreen} />
      <AuthStack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      <AuthStack.Screen name="OTPVerify" component={OTPVerifyScreen} />
      <AuthStack.Screen name="ResetPassword" component={ResetPasswordScreen} />
      <AuthStack.Screen name="Privacy" component={PrivacyScreen} />
    </AuthStack.Navigator>

  );
});

const AuthenticatedNavigator = React.memo(() => {
  return (
    <AppStack.Navigator
      initialRouteName="Main"
      screenOptions={{
        header: (props) => <Header {...props} />,

        cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
      }}
    >
      <AppStack.Screen name="Main" component={MainTabs} />
      <AppStack.Screen name="PDFViewer" component={PDFViewerScreen} />
      <AppStack.Screen name="Profile" component={ProfileScreen} />
      <AppStack.Screen name="Privacy" component={PrivacyScreen} />
      <AppStack.Screen name="ContactDev" component={ContactDevScreen} />
    </AppStack.Navigator>
  );
});

function RootNavigator() {
  const { user, loading } = useAuth();

  const [appReady, setAppReady] = useState(false);
  const [showAdBlockerModal, setShowAdBlockerModal] = useState(false);

  useEffect(() => {
    // 🎨 Hide the native static splash screen immediately so our JS Cinematic LoadingScreen is visible!
    SplashScreen.hideAsync().catch(() => {});

    if (!loading) {
      if (isAdBlockerDetected) {
        setShowAdBlockerModal(true);
      }
      
      // 🛡️ Stability Guard: Keep the cinematic loading sequence visible for 3.1s
      const timer = setTimeout(() => {
        setAppReady(true);
        setGlobalAppReady(true);
      }, 3100);
      
      return () => clearTimeout(timer);
    }
  }, [loading]);

  if (!appReady) {
    return (
      <View style={{ flex: 1 }}>
        <LoadingScreen />
        <AdBlockerModal 
          visible={showAdBlockerModal} 
          onClose={() => setShowAdBlockerModal(false)} 
        />
      </View>
    );
  }

  return user?.token ? <AuthenticatedNavigator /> : <AuthNavigator />;
}

function GlobalHandlerRegister() {
  const { showOfflineModal } = useUI();
  useEffect(() => {
    setGlobalOfflineHandler(showOfflineModal);
  }, [showOfflineModal]);
  return null;
}




export default function App() {
  // 🔐 Security: Global Screenshot Prevention
  usePreventScreenCapture();
  
  useEffect(() => {
    // Lock the orientation to portrait dynamically for phones to prevent UI breakage.
    // This allows the Android Manifest to remain unrestricted for Android 16 foldable compliance.
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(() => {});
    SplashScreen.preventAutoHideAsync().catch(() => {});
  }, []);

  return (
    <ThemeProvider>
      <UIProvider>
        <SafeAreaProvider>
          <AuthProvider>
            <HeaderProvider>
              <AppContent />
            </HeaderProvider>
          </AuthProvider>
        </SafeAreaProvider>
      </UIProvider>
    </ThemeProvider>
  );
}
function AppContent() {
  const { theme, colors } = useTheme();

  useEffect(() => {
    initializeAds().catch(err => {});
    
    // Note: Android 15 Edge-to-Edge is enabled globally in app.json.
    // Avoid calling NavigationBar.setBackgroundColorAsync here as it triggers
    // a deprecation warning in Google Play Console for Android 15.
    if (Platform.OS === 'android') {
      try {
        NavigationBar.setButtonStyleAsync(theme === 'dark' ? 'light' : 'dark').catch(() => {});
      } catch (e) {}
    }
  }, [theme, colors]);

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.background }}>
      <GlobalHandlerRegister />
      <NavigationContainer 
        ref={navigationRef}
        theme={theme === 'dark' ? DarkTheme : LightTheme}
      >
        <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
        <NotificationProvider>
          <SavedProvider>
            <RootNavigator />
          </SavedProvider>
        </NotificationProvider>
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}

