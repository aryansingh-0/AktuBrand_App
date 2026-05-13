import { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import * as Device from 'expo-device';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { Dimensions, Keyboard, KeyboardAvoidingView, Platform, View, ScrollView } from 'react-native';
import { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';

import AuthHero from '../components/auth/AuthHero';
import LoginForm from '../components/auth/LoginForm';
import Button from '../components/ui/Button';
import TurnstileCaptcha from '../components/ui/TurnstileCaptcha';
import EliteModal from '../components/ui/EliteModal';
import { useAuth } from '../context/AuthContext';
import { loginUser } from '../services/api';
import { AuthStackParamList } from '../types/navigation';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const isTablet = SCREEN_WIDTH >= 768;

interface LoginScreenProps {
  navigation: StackNavigationProp<AuthStackParamList, 'Login'>;
  route: RouteProp<AuthStackParamList, 'Login'>;
}

type LoginRouteParams = { initialEmail?: string } | undefined;

export default function LoginScreen({ navigation, route }: LoginScreenProps) {
  const { colors, theme } = useTheme();
  const { login: setAuthUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  const params = route.params as LoginRouteParams;
  const [email, setEmail] = useState(params?.initialEmail || '');
  const [password, setPassword] = useState('');
  const fadeVal = useSharedValue(0);

  const animatedFormStyle = useAnimatedStyle(() => ({
    opacity: fadeVal.value
  }));
  const [modalConfig, setModalConfig] = useState<{
    visible: boolean;
    title: string;
    message: string;
    type: 'error' | 'success' | 'info';
    onConfirm?: () => void;
  }>({
    visible: false,
    title: '',
    message: '',
    type: 'info'
  });

  const [isVerified, setIsVerified] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [showCaptchaWidget, setShowCaptchaWidget] = useState(true);
  const SITE_KEY = '0x4AAAAAADK_DobzBb3LLGH6';

  useEffect(() => {
    const showSubscription = Keyboard.addListener('keyboardDidShow', () => setIsKeyboardVisible(true));
    const hideSubscription = Keyboard.addListener('keyboardDidHide', () => setIsKeyboardVisible(false));
    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  useEffect(() => {
    if (params?.initialEmail) { setEmail(params.initialEmail); setShowForm(true); }
  }, [params?.initialEmail]);

  useEffect(() => {
    if (showForm) {
      fadeVal.value = withTiming(1, { duration: 400 });
    }
  }, [showForm]);

  // Called with a guaranteed valid token
  const executeLogin = async () => {
    setLoading(true);
    try {
      const deviceName = `${Device.osName}` || 'Mobile App';
      const user = await loginUser(email, password, deviceName, captchaToken || '');
      await setAuthUser(user);
    } catch (e: any) {
      setModalConfig({
        visible: true,
        title: 'Authentication Error',
        message: e.message || 'Something went wrong during sign-in.',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    if (!email || !password) {
      setModalConfig({
        visible: true,
        title: 'Incomplete Credentials',
        message: 'Please fill in both email and password to proceed.',
        type: 'error'
      });
      return;
    }
    if (!isVerified || !captchaToken) {
      setModalConfig({
        visible: true,
        title: 'Verification Required',
        message: 'Please complete the security check before logging in.',
        type: 'warning'
      });
      return;
    }

    executeLogin();
  };

  return (
    <SafeAreaView style={{ backgroundColor: colors.background }} className="flex-1" edges={['bottom', 'top']}>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={{ flex: 1 }}
      >
        <AuthHero
          height={showForm || isKeyboardVisible ? SCREEN_HEIGHT * 0.15 : (isTablet ? SCREEN_HEIGHT * 0.88 : SCREEN_HEIGHT * 0.8)}
          title={showForm || isKeyboardVisible ? "" : "Scholar Elite"}
          subtitle={showForm || isKeyboardVisible ? "" : "Precision. Privacy. Perfection."}
          compactMode={showForm || isKeyboardVisible}
        />

        <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 24, paddingHorizontal: 32, justifyContent: 'center' }} showsVerticalScrollIndicator={false}>
          {!showForm ? (
            <Button
              title="Start Now"
              onPress={() => setShowForm(true)}
              className="rounded-full py-5 shadow-lg shadow-orange-500/20"
              textClassName="tracking-widest font-black"
            />
          ) : (
            <View className="w-full">
              <LoginForm
                isRegister={false}
                email={email}
                password={password}
                loading={loading}
                onEmailChange={setEmail}
                onPasswordChange={setPassword}
                isPrivacyAccepted={true}
                setIsPrivacyAccepted={() => { }}
                onPressPrivacy={() => { }}
                onSubmit={handleLogin}
                onToggleMode={() => navigation.navigate('Signup')}
                onForgotPassword={() => navigation.navigate('ForgotPassword')}
                name=""
                onNameChange={() => { }}
                captchaNode={
                  showCaptchaWidget ? (
                    <TurnstileCaptcha
                      siteKey={SITE_KEY}
                      visible={true}
                      noContainer={true}
                      onVerify={(token) => {
                        setCaptchaToken(token);
                        setIsVerified(true);
                        setTimeout(() => setShowCaptchaWidget(false), 5000);
                      }}
                      onError={() => setIsVerified(false)}
                    />
                  ) : null
                }
              />
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      <EliteModal
        visible={modalConfig.visible}
        title={modalConfig.title}
        message={modalConfig.message}
        type={modalConfig.type}
        onConfirm={modalConfig.onConfirm}
        onClose={() => setModalConfig({ ...modalConfig, visible: false })}
        confirmText="Okay"
      />
    </SafeAreaView>
  );
}
