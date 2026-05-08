import { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import * as Device from 'expo-device';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Dimensions, ScrollView, View } from 'react-native';
import { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';

import AuthHero from '../components/auth/AuthHero';
import LoginForm from '../components/auth/LoginForm';
import Button from '../components/ui/Button';
import CaptchaModal from '../components/ui/CaptchaModal';
import EliteModal from '../components/ui/EliteModal';
import { useAuth } from '../context/AuthContext';
import { loginUser } from '../services/api';
import { AuthStackParamList } from '../types/navigation';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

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

  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [isVerified, setIsVerified] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const SITE_KEY = '0x4AAAAAADK_DobzBb3LLGH6';

  useEffect(() => {
    if (params?.initialEmail) { setEmail(params.initialEmail); setShowForm(true); }
  }, [params?.initialEmail]);

  useEffect(() => {
    if (showForm) {
      fadeVal.value = withTiming(1, { duration: 400 });
    }
  }, [showForm]);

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

    setLoading(true);

    if (!isVerified) {
      setVerifying(true);
      setLoading(false);
      return;
    }
    setVerifying(false);

    try {
      const deviceName = `${Device.osName}` || 'Mobile App';
      const user = await loginUser(email, password, deviceName, captchaToken || undefined);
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

  return (
    <SafeAreaView style={{ backgroundColor: colors.background }} className="flex-1" edges={['bottom']}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />

        <AuthHero
          height={showForm ? SCREEN_HEIGHT * 0.6 : SCREEN_HEIGHT * 0.85}
          title="Scholar Elite"
          subtitle="Precision. Privacy. Perfection."
        />

        <View className="flex-1 px-8 pb-6 justify-center">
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
              />
              <CaptchaModal
                visible={verifying}
                siteKey={SITE_KEY}
                onVerify={(token) => {
                  setCaptchaToken(token);
                  setIsVerified(true);
                  setVerifying(false);
                  setTimeout(() => handleLogin(), 100);
                }}
                onError={() => {
                  setIsVerified(false);
                  setVerifying(false);
                }}
                subtitle="Verifying your session for secure access..."
              />
            </View>
          )}
        </View>
      </ScrollView>

      <EliteModal
        visible={modalConfig.visible}
        title={modalConfig.title}
        message={modalConfig.message}
        type={modalConfig.type}
        onConfirm={modalConfig.onConfirm || (() => setModalConfig({ ...modalConfig, visible: false }))}
        confirmText="Okay"
      />
    </SafeAreaView>
  );
}
