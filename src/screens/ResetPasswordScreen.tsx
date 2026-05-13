import { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import { Dimensions, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';

import AuthHero from '../components/auth/AuthHero';
import Button from '../components/ui/Button';
import EliteInput from '../components/ui/EliteInput';
import EliteModal, { EliteModalType } from '../components/ui/EliteModal';
import TurnstileCaptcha from '../components/ui/TurnstileCaptcha';
import { resetPassword } from '../services/api';
import { AuthStackParamList } from '../types/navigation';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function ResetPasswordScreen({ route, navigation }: { route: RouteProp<AuthStackParamList, 'ResetPassword'>; navigation: StackNavigationProp<AuthStackParamList, 'ResetPassword'> }) {
  const { colors, theme } = useTheme();
  const { email, otp } = route.params;
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [showCaptchaWidget, setShowCaptchaWidget] = useState(true);
  const SITE_KEY = '0x4AAAAAADK_DobzBb3LLGH6';
  const [modalConfig, setModalConfig] = useState<{
    visible: boolean;
    title: string;
    message: string;
    type: EliteModalType;
    onConfirm?: () => void;
  }>({
    visible: false,
    title: '',
    message: '',
    type: 'info'
  });

  const executeReset = async () => {
    setLoading(true);
    try {
      await resetPassword(email, otp, password, captchaToken || '');
      setModalConfig({
        visible: true,
        title: 'Success',
        message: 'Your password has been reset successfully! You can now log in with your new credentials.',
        type: 'success',
        onConfirm: () => navigation.navigate('Login', { initialEmail: email } as any)
      });
    } catch (e: any) {
      setModalConfig({
        visible: true,
        title: 'Reset Failed',
        message: e.message || 'Something went wrong during the reset process.',
        type: 'error'
      });
    } finally {
      setLoading(false);
      setIsVerified(false);
      setCaptchaToken(null);
    }
  };

  const handleReset = async () => {
    if (!password) {
      setModalConfig({
        visible: true,
        title: 'Invalid Input',
        message: 'Please enter a new password to secure your account.',
        type: 'warning'
      });
      return;
    }
    if (password !== confirmPassword) {
      setModalConfig({
        visible: true,
        title: 'Passwords Mismatch',
        message: 'The password confirmation does not match. Please re-enter them.',
        type: 'error'
      });
      return;
    }
    if (!isVerified || !captchaToken) {
      setModalConfig({
        visible: true,
        title: 'Verification Required',
        message: 'Please complete the security check before resetting.',
        type: 'warning'
      });
      return;
    }
    executeReset();
  };

  return (
    <SafeAreaView style={{ backgroundColor: colors.background }} className="flex-1" edges={['bottom']}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
        <AuthHero height={SCREEN_HEIGHT * 0.4} title="Security" subtitle="Create a powerful new password." />

        <View className="flex-1 px-8 pt-10">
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

          <View className="mb-4">
            <EliteInput
              icon="lock-closed-outline"
              placeholder="New Password"
              value={password}
              onChangeText={setPassword}
              isPassword={true}
            />
          </View>

          <View className="mb-6">
            <EliteInput
              icon="shield-checkmark-outline"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              isPassword={true}
            />
          </View>

          <Button
            title={loading ? 'PLEASE WAIT...' : 'RESET PASSWORD'}
            onPress={handleReset}
            loading={loading}
            className="rounded-full py-4 shadow-lg shadow-orange-500/20"
            textClassName="text-sm font-black tracking-widest"
          />

          {/* TOGGLE */}
          <View className="mt-8 items-center pb-10">
            <Button
              title="Return to Login"
              onPress={() => navigation.navigate('Login' as any)}
              className="bg-transparent border rounded-full py-4 w-full"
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
        onConfirm={modalConfig.onConfirm}
        onClose={() => {
          if (modalConfig.onConfirm && modalConfig.type === 'success') {
             modalConfig.onConfirm();
          }
          setModalConfig({ ...modalConfig, visible: false });
        }}
      />
    </SafeAreaView>
  );
}
