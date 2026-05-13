import { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { Dimensions, Keyboard, KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { AuthStackParamList } from '../types/navigation';

import AuthHero from '../components/auth/AuthHero';
import LoginForm from '../components/auth/LoginForm';
import Button from '../components/ui/Button';
import EliteModal from '../components/ui/EliteModal';
import TurnstileCaptcha from '../components/ui/TurnstileCaptcha';
import { signupUser } from '../services/api';
import { DeviceEventEmitter } from '../utils/eventEmitter';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const isTablet = SCREEN_WIDTH >= 768;

interface SignupScreenProps {
  navigation: StackNavigationProp<AuthStackParamList, 'Signup'>;
  route: RouteProp<AuthStackParamList, 'Signup'>;
}

export default function SignupScreen({ navigation, route }: SignupScreenProps) {
  const { colors, theme } = useTheme();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isPrivacyAccepted, setIsPrivacyAccepted] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const fadeVal = useSharedValue(0);

  const animatedFormStyle = useAnimatedStyle(() => ({
    opacity: fadeVal.value
  }));

  useEffect(() => {
    if (showForm) {
      fadeVal.value = withTiming(1, { duration: 400 });
    }
  }, [showForm]);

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

  // Called with a guaranteed valid captcha token
  const executeSignup = useCallback(async () => {
    setLoading(true);

    if (!email.toLowerCase().endsWith('@gmail.com')) {
      setLoading(false);
      setModalConfig({
        visible: true,
        title: 'Invalid Email Domain',
        message: 'Registration is restricted to @gmail.com addresses only.',
        type: 'error'
      });
      return;
    }

    try {
      await signupUser(name, email, password, captchaToken || '');
      setModalConfig({
        visible: true,
        title: 'Verification Needed 🎓',
        message: 'A security OTP has been sent to your Gmail address.',
        type: 'success',
        onConfirm: () => {
          setModalConfig((prev) => ({ ...prev, visible: false }));
          navigation.navigate('OTPVerify', { email });
        }
      });
    } catch (e: any) {
      setModalConfig({
        visible: true,
        title: 'Registration Error',
        message: e.message || 'Something went wrong during sign-up.',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  }, [email, password, name, captchaToken, navigation]);

  useEffect(() => {
    const sub = DeviceEventEmitter.addListener('PRIVACY_ACCEPTED', () => {
      setIsPrivacyAccepted(true);
      setShowForm(true);
    });
    return () => sub.remove();
  }, []);


  const handleSignup = useCallback(async () => {
    if (!email || !password || !name) {
      setModalConfig({
        visible: true,
        title: 'Incomplete Credentials',
        message: 'Please fill in all the required fields to proceed.',
        type: 'error'
      });
      return;
    }

    if (!isPrivacyAccepted) {
      setModalConfig({
        visible: true,
        title: 'Privacy Policy',
        message: 'Please read and accept the Privacy Policy & Terms to create your account.',
        type: 'warning'
      });
      return;
    }

    if (!isVerified || !captchaToken) {
      setModalConfig({
        visible: true,
        title: 'Verification Required',
        message: 'Please complete the security check before signing up.',
        type: 'warning'
      });
      return;
    }

    executeSignup();
  }, [email, password, name, isPrivacyAccepted, isVerified, captchaToken, executeSignup, navigation]);



  const handleToggleMode = useCallback(() => {
    navigation.navigate('Login');
  }, [navigation]);


  const handlePressPrivacy = useCallback(() => {
    navigation.navigate('Privacy', { fromSignup: true });
  }, [navigation]);


  return (
    <SafeAreaView style={{ backgroundColor: colors.background }} className="flex-1" edges={['bottom', 'top']}>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <AuthHero
          height={showForm || isKeyboardVisible ? SCREEN_HEIGHT * 0.15 : (isTablet ? SCREEN_HEIGHT * 0.88 : SCREEN_HEIGHT * 0.8)}
          title={showForm || isKeyboardVisible ? "" : "Elite Access"}
          subtitle={showForm || isKeyboardVisible ? "" : "Join the exclusive academic circle."}
          compactMode={showForm || isKeyboardVisible}
        />

        <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 24, paddingHorizontal: 32, justifyContent: 'center' }} showsVerticalScrollIndicator={false}>
          {!showForm ? (
            <Button
              title="Signup Now"
              onPress={() => setShowForm(true)}
              className="rounded-full py-5 shadow-lg shadow-orange-500/20"
              textClassName="tracking-widest font-black"
            />
          ) : (
            <View className="w-full">
              <LoginForm
                isRegister={true}
                email={email}
                password={password}
                isPrivacyAccepted={isPrivacyAccepted}
                setIsPrivacyAccepted={setIsPrivacyAccepted}
                onPressPrivacy={handlePressPrivacy}
                name={name}
                loading={loading}
                onEmailChange={setEmail}
                onPasswordChange={setPassword}
                onNameChange={setName}
                onSubmit={handleSignup}
                onToggleMode={handleToggleMode}
                onForgotPassword={() => { }}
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
        confirmText="OKAY !"
      />
    </SafeAreaView>
  );
}
