import { Ionicons } from '@expo/vector-icons';
import { Text, TouchableOpacity, View } from 'react-native';
import Button from '../ui/Button';
import EliteInput from '../ui/EliteInput';

interface LoginFormProps {
  isRegister: boolean;
  email: string;
  password: string;
  name: string;
  loading: boolean;

  isPrivacyAccepted: boolean;
  setIsPrivacyAccepted: (val: boolean) => void;
  onPressPrivacy: () => void;

  onEmailChange: (text: string) => void;
  onPasswordChange: (text: string) => void;
  onNameChange: (text: string) => void;
  onSubmit: () => void;
  onToggleMode: () => void;
  onForgotPassword: () => void;
}

import { useTheme } from '../../context/ThemeContext';

export default function LoginForm({
  isRegister,
  email,
  password,
  name,
  loading,
  isPrivacyAccepted,
  setIsPrivacyAccepted,
  onPressPrivacy,
  onEmailChange,
  onPasswordChange,
  onNameChange,
  onSubmit,
  onToggleMode,
  onForgotPassword,
}: LoginFormProps) {
  const { colors, theme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <View className="w-full">

      {/* NAME INPUT */}
      {isRegister && (
        <View className="mb-4">
          <EliteInput
            icon="person-outline"
            placeholder="Full Name"
            value={name}
            onChangeText={onNameChange}
          />
        </View>
      )}

      {/* EMAIL */}
      <View className="mb-4">
        <EliteInput
          icon="mail-outline"
          placeholder="Email Address"
          value={email}
          onChangeText={onEmailChange}
          keyboardType="email-address"
        />
      </View>

      {/* PASSWORD */}
      <View className="mb-4">
        <EliteInput
          icon="lock-closed-outline"
          placeholder="Password"
          value={password}
          onChangeText={onPasswordChange}
          isPassword={true}
        />
      </View>

      {/* PRIVACY SECTION */}
      {isRegister && (
        <View className="flex-row items-start px-2 mb-6" style={{ overflow: 'hidden' }}>
          <TouchableOpacity
            onPress={() => setIsPrivacyAccepted(!isPrivacyAccepted)}
            activeOpacity={0.7}
            style={{
              width: 22, height: 22, borderRadius: 7, borderWidth: 1.5,
              alignItems: 'center', justifyContent: 'center', marginTop: 1,
              backgroundColor: isPrivacyAccepted ? colors.primary : colors.surfaceLight,
              borderColor: isPrivacyAccepted ? colors.primary : colors.border,
            }}
          >
            {isPrivacyAccepted && (
              <Ionicons name="checkmark" size={14} color={isDark ? colors.background : '#ffffff'} />
            )}
          </TouchableOpacity>

          <View className="ml-3 flex-1">
            <Text style={{ color: colors.textMuted }} className="text-[11px] leading-4 pb-1">
              I agree to the{' '}
              <Text
                style={{ color: colors.primary }}
                className="font-bold"
                onPress={onPressPrivacy}
              >
                Privacy Policy & Terms
              </Text>{' '}
              and acknowledge this is an unofficial platform. I will use it responsibly.
            </Text>
          </View>
        </View>
      )}

      {/* FORGOT PASSWORD */}
      {!isRegister && (
        <TouchableOpacity onPress={onForgotPassword} className="self-end mb-6">
          <Text style={{ color: colors.primary }} className="text-[11px] font-bold tracking-widest">
            FORGOT PASSWORD?
          </Text>
        </TouchableOpacity>
      )}

      {/* UNOFFICIAL DISCLAIMER */}
      <View className="mb-4 px-2 items-center">
        <Text style={{ color: colors.textMuted }} className="text-[9px] font-medium tracking-wide opacity-60 text-center">
          * This is an independent, unofficial platform and not affiliated with AKTU.
        </Text>
      </View>

      {/* SUBMIT BUTTON */}
      <Button
        title={loading ? 'PLEASE WAIT...' : isRegister ? 'CONTINUE' : 'LOGIN'}
        onPress={onSubmit}
        loading={loading}
        disabled={isRegister && !isPrivacyAccepted}
        className={`rounded-full py-4 ${isRegister && !isPrivacyAccepted
          ? 'bg-gray-600'
          : 'shadow-lg shadow-orange-500/20'
          }`}
        textClassName="text-sm font-black tracking-widest"
      />

      {/* TOGGLE */}
      <View className="mt-8 items-center pb-10">
        <Text style={{ color: colors.textMuted }} className="text-[11px] font-medium tracking-wide mb-3">
          {isRegister ? 'Already have an account?' : 'New here? Create an account'}
        </Text>

        <Button
          variant="outlined"
          title={isRegister ? 'Login' : 'Create Account'}
          onPress={onToggleMode}
          className="rounded-full py-4 w-full"
          textClassName="text-xs font-black uppercase tracking-widest"
        />
      </View>
    </View>
  );
}