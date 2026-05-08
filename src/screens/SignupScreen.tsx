import { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { Dimensions, ScrollView, View } from 'react-native';
import { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { AuthStackParamList } from '../types/navigation';

import AuthHero from '../components/auth/AuthHero';
import LoginForm from '../components/auth/LoginForm';
import Button from '../components/ui/Button';
import CaptchaModal from '../components/ui/CaptchaModal';
import EliteModal from '../components/ui/EliteModal';
import { signupUser } from '../services/api';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface SignupScreenProps {
  navigation: StackNavigationProp<AuthStackParamList, 'Signup'>;
  route: RouteProp<AuthStackParamList, 'Signup'>;
}

export default function SignupScreen({ navigation }: SignupScreenProps) {
  const { colors, theme } = useTheme();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isPrivacyAccepted, setIsPrivacyAccepted] = useState(true);
  const [showForm, setShowForm] = useState(false);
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

  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [isVerified, setIsVerified] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const SITE_KEY = '0x4AAAAAADK_DobzBb3LLGH6';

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
        title: 'Policy Agreement Required',
        message: 'Please accept the Privacy Policy and Terms to create an account.',
        type: 'info'
      });
      return;
    }

    setLoading(true);

    if (!isVerified) {
      setVerifying(true);
      setLoading(false); // Stop button loading because modal is showing
      return;
    }
    setVerifying(false);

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
      await signupUser(name, email, password, captchaToken || undefined);
      setModalConfig({
        visible: true,
        title: 'Verification Needed',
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
  }, [email, password, name, isPrivacyAccepted, isVerified, captchaToken, navigation]);

  const handleToggleMode = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handlePressPrivacy = useCallback(() => {
    navigation.navigate('Privacy');
  }, [navigation]);

  return (
    <SafeAreaView style={{ backgroundColor: colors.background }} className="flex-1" edges={['bottom']}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />

        <AuthHero
          height={showForm ? SCREEN_HEIGHT * 0.5 : SCREEN_HEIGHT * 0.85}
          title="Elite Access"
          subtitle="Join the exclusive academic circle."
        />

        <View className="flex-1 px-8 pt-6 pb-6 justify-center">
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
              />
              <CaptchaModal
                visible={verifying}
                siteKey={SITE_KEY}
                onVerify={(token) => {
                  setCaptchaToken(token);
                  setIsVerified(true);
                  setVerifying(false);
                  setTimeout(() => handleSignup(), 100);
                }}
                onError={() => {
                  setIsVerified(false);
                  setVerifying(false);
                }}
                subtitle="Verifying your connection for a secure registration..."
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
        confirmText="Acknowledged"
      />
    </SafeAreaView>
  );
}
