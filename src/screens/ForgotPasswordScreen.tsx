import { Ionicons } from '@expo/vector-icons';
import { StackNavigationProp } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Dimensions, ScrollView, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';

import AuthHero from '../components/auth/AuthHero';
import Button from '../components/ui/Button';
import EliteInput from '../components/ui/EliteInput';
import EliteModal, { EliteModalType } from '../components/ui/EliteModal';
import TurnstileCaptcha from '../components/ui/TurnstileCaptcha';
import { forgotPassword, resendOTP } from '../services/api';
import { AuthStackParamList } from '../types/navigation';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function ForgotPasswordScreen({ navigation }: { navigation: StackNavigationProp<AuthStackParamList, 'ForgotPassword'> }) {
  const { colors, theme } = useTheme();
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [showCaptchaWidget, setShowCaptchaWidget] = useState(true);
  const SITE_KEY = '0x4AAAAAADK_DobzBb3LLGH6';

  const [modalConfig, setModalConfig] = useState<{
    visible: boolean;
    title: string;
    message: string;
    type: EliteModalType;
  }>({
    visible: false,
    title: '',
    message: '',
    type: 'info'
  });

  // Fade-in animation for OTP section
  const otpFade = useSharedValue(0);
  const otpAnimStyle = useAnimatedStyle(() => ({
    opacity: otpFade.value,
  }));



  // Step 1: Send OTP
  const executeSendOtp = async () => {
    setLoading(true);
    try {
      await forgotPassword(email, captchaToken || '');
      setOtpSent(true);
      otpFade.value = withTiming(1, { duration: 400 });
    } catch (e: any) {
      setModalConfig({
        visible: true,
        title: 'Request Failed',
        message: e.message || 'Something went wrong while sending the OTP.',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async () => {
    if (!email) {
      setModalConfig({
        visible: true,
        title: 'Invalid Email',
        message: 'Please enter your email address to recover your account.',
        type: 'warning'
      });
      return;
    }
    if (!isVerified || !captchaToken) {
      setModalConfig({
        visible: true,
        title: 'Verification Required',
        message: 'Please complete the security check before sending OTP.',
        type: 'warning'
      });
      return;
    }
    executeSendOtp();
  };

  // Resend OTP
  const executeResendOtp = async () => {
    setLoading(true);
    try {
      await resendOTP(email, captchaToken || '');
    } catch (e: any) {
      setModalConfig({
        visible: true,
        title: 'Resend Failed',
        message: e.message || 'Something went wrong while resending the OTP.',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (!email) return;
    if (!isVerified || !captchaToken) {
      setModalConfig({
        visible: true,
        title: 'Verification Required',
        message: 'Please complete the security check before resending OTP.',
        type: 'warning'
      });
      return;
    }
    executeResendOtp();
  };

  // Step 2: Verify OTP → navigate to ResetPassword
  const handleVerifyOtp = () => {
    if (otp.length < 4) {
      setModalConfig({
        visible: true,
        title: 'Invalid OTP',
        message: 'Please enter a valid OTP code to verify your identity.',
        type: 'warning'
      });
      return;
    }
    navigation.navigate('ResetPassword', { email, otp });
  };


  return (
    <SafeAreaView style={{ backgroundColor: colors.background }} className="flex-1" edges={['bottom']}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
        <AuthHero height={SCREEN_HEIGHT * 0.4} title="Recovery" subtitle="Unlock your portal access." />

        <View className="flex-1 px-8 pt-10">


          {/* EMAIL INPUT */}
          <View className="mb-4">
            <EliteInput
              icon="mail-outline"
              placeholder="Email Address"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              editable={!otpSent}
            />
          </View>

          {/* 🛡️ Security Verification */}
          {showCaptchaWidget && (
            <View className="mb-4">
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
            </View>
          )}

          {/* SEND OTP BUTTON (only before OTP is sent) */}
          {!otpSent && (
            <Button
              title={loading ? 'PLEASE WAIT...' : 'SEND OTP'}
              onPress={handleSendOtp}
              loading={loading}
              className="rounded-full py-4 shadow-lg shadow-orange-500/20"
              textClassName="text-sm font-black tracking-widest"
            />
          )}

          {/* OTP SECTION (appears after send) */}
          {otpSent && (
            <Animated.View style={otpAnimStyle}>
              {/* Success indicator */}
              <View className="flex-row items-center mb-4 px-1">
                <Ionicons name="checkmark-circle" size={16} color="#22c55e" style={{ marginRight: 6 }} />
                <Text className="text-green-500 text-[11px] font-semibold tracking-wide">
                  OTP sent to {email}
                </Text>
              </View>

              {/* OTP INPUT */}
              <View className="mb-4">
                <EliteInput
                  icon="key-outline"
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChangeText={setOtp}
                  keyboardType="number-pad"
                  maxLength={6}
                />
              </View>

              {/* VERIFY BUTTON */}
              <Button
                title="VERIFY & CONTINUE"
                onPress={handleVerifyOtp}
                className="rounded-full py-4 shadow-lg shadow-orange-500/20"
                textClassName="text-sm font-black tracking-widest"
              />

              {/* RESEND OTP */}
              <View className="mt-6 items-center">
                <Text
                  style={{ color: colors.textMuted }}
                  className="text-[11px] font-medium tracking-wide"
                  onPress={handleResendOtp}
                >
                  Didn't receive? <Text style={{ color: colors.primary }} className="font-bold">Resend OTP</Text>
                </Text>
              </View>
            </Animated.View>
          )}

          {/* TOGGLE OPTIONS */}
          <View className="mt-8 items-center pb-10">
            <Button
              title="Return to Login"
              onPress={() => navigation.navigate('Login')}
              className="bg-transparent border rounded-full py-4 w-full mb-4"
              style={{ borderColor: colors.primary }}
              textClassName="text-xs font-bold"
            />
          </View>
        </View>

        <View className="pb-8 items-center">
          <Text style={{ color: colors.primary, opacity: 0.2 }} className="text-[9px] font-bold tracking-[3px]">AKTU BRAND - PREMIUM SERIES</Text>
        </View>

      </ScrollView>
      <EliteModal
        visible={modalConfig.visible}
        title={modalConfig.title}
        message={modalConfig.message}
        type={modalConfig.type}
        onClose={() => setModalConfig({ ...modalConfig, visible: false })}
      />
    </SafeAreaView>
  );
}
