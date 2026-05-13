import { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';

import AuthHero from '../components/auth/AuthHero';
import OTPForm from '../components/auth/OTPForm';
import CelebrationModal from '../components/auth/CelebrationModal';
import EliteModal from '../components/ui/EliteModal';
import TurnstileCaptcha from '../components/ui/TurnstileCaptcha';
import { verifyOTP, resendOTP } from '../services/api';
import { AuthStackParamList } from '../types/navigation';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface OTPVerifyScreenProps {
  navigation: StackNavigationProp<AuthStackParamList, 'OTPVerify'>;
  route: RouteProp<AuthStackParamList, 'OTPVerify'>;
}

export default function OTPVerifyScreen({ route, navigation }: OTPVerifyScreenProps) {
  const { colors, theme } = useTheme();
  const { email } = route.params;
  const isReset = (route.params as any).isReset;

  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [alertConfig, setAlertConfig] = useState({ visible: false, title: '', message: '', type: 'info' as any });

  const SITE_KEY = '0x4AAAAAADK_DobzBb3LLGH6';

  const [isVerified, setIsVerified] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [showCaptchaWidget, setShowCaptchaWidget] = useState(true);

  const scaleAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startCelebration = () => {
    setShowCelebration(true);
    Animated.parallel([
      Animated.spring(scaleAnim, { toValue: 1, tension: 20, friction: 5, useNativeDriver: true }),
      Animated.timing(opacityAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
    ]).start();
  };

  // ─── Core verify logic (called with a guaranteed token) ──────────────────
  const executeVerify = async () => {
    setLoading(true);
    try {
      if (isReset) {
        navigation.navigate('ResetPassword', { email, otp });
      } else {
        await verifyOTP(email, otp, captchaToken || '');
        startCelebration();
      }
    } catch (e: any) {
      setAlertConfig({
        visible: true,
        title: 'Verification Failed',
        message: e.message || 'The OTP code is incorrect or has expired.',
        type: 'error',
      });
      setLoading(false);
      setIsVerified(false);
      setCaptchaToken(null);
    }
  };

  // ─── Core resend logic (called with a guaranteed token) ──────────────────
  const executeResend = async () => {
    setResending(true);
    try {
      await resendOTP(email, captchaToken || '');
      setAlertConfig({
        visible: true,
        title: 'OTP Resent',
        message: 'A fresh security code has been sent to your Gmail inbox.',
        type: 'success',
      });
    } catch (e: any) {
      setAlertConfig({
        visible: true,
        title: 'Resend Failed',
        message: e.message || 'Unable to resend OTP at this moment.',
        type: 'error',
      });
    } finally {
      setResending(false);
      setIsVerified(false);
      setCaptchaToken(null);
    }
  };

  // ─── Public handlers (called by the UI buttons) ───────────────────────────
  const handleVerify = () => {
    if (otp.length < 4) {
      setAlertConfig({
        visible: true,
        title: 'Invalid OTP',
        message: 'Please enter the complete OTP code sent to your Gmail.',
        type: 'warning',
      });
      return;
    }

    if (!isVerified || !captchaToken) {
      setAlertConfig({
        visible: true,
        title: 'Verification Required',
        message: 'Please complete the security check before verifying.',
        type: 'warning',
      });
      return;
    }

    executeVerify();
  };

  const handleResend = () => {
    if (!isVerified || !captchaToken) {
      setAlertConfig({
        visible: true,
        title: 'Verification Required',
        message: 'Please complete the security check before resending.',
        type: 'warning',
      });
      return;
    }
    executeResend();
  };

  return (
    <SafeAreaView style={{ backgroundColor: colors.background }} className="flex-1" edges={['bottom']}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />

        <AuthHero
          height={SCREEN_HEIGHT * 0.4}
          title="Verification"
          subtitle={`Sent to ${email}`}
        />

        <OTPForm
          otp={otp}
          onChange={setOtp}
          loading={loading}
          resending={resending}
          cooldown={0}
          onVerify={handleVerify}
          onResend={handleResend}
          onBack={() => navigation.goBack()}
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


        <View className="pb-8 items-center">
          <Text style={{ color: colors.primary, opacity: 0.2 }} className="text-[9px] font-bold tracking-[3px]">AKTU BRAND - PREMIUM SERIES</Text>
        </View>
      </ScrollView>

      <CelebrationModal
        visible={showCelebration}
        email={email}
        scaleAnim={scaleAnim}
        opacityAnim={opacityAnim}
        onDismiss={(em) => { setShowCelebration(false); navigation.navigate('Login', { initialEmail: em }); }}
      />

      <EliteModal
        visible={alertConfig.visible}
        title={alertConfig.title}
        message={alertConfig.message}
        type={alertConfig.type}
        onClose={() => setAlertConfig({ ...alertConfig, visible: false })}
      />
    </SafeAreaView>
  );
}
