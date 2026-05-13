import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import Button from '../ui/Button';
import EliteInput from '../ui/EliteInput';

interface OTPFormProps {
  otp: string;
  onChange: (text: string) => void;
  loading: boolean;
  resending: boolean;
  cooldown: number;
  onVerify: () => void;
  onResend: () => void;
  onBack: () => void;
  captchaNode?: React.ReactNode;
}


import { useTheme } from '../../context/ThemeContext';

export default function OTPForm({ otp, onChange, loading, resending, cooldown, onVerify, onResend, onBack, captchaNode }: OTPFormProps) {
  const { colors } = useTheme();

  return (
    <View className="flex-1 px-8 pt-10">
      {/* OTP Input */}
      <View className="mb-6">
        <EliteInput
          icon="key-outline"
          placeholder="000000"
          value={otp}
          onChangeText={onChange}
          keyboardType="number-pad"
          maxLength={6}
        />
      </View>

      {/* CAPTCHA SECTION */}
      {captchaNode && (
        <View className="mb-4">
          {captchaNode}
        </View>
      )}

      {/* Verify Button */}
      <Button
        title={loading ? 'VERIFYING...' : 'VERIFY'}
        onPress={onVerify}
        loading={loading}
        className="rounded-full py-4 shadow-lg shadow-orange-500/20"
        textClassName="text-sm font-black tracking-widest"
      />

      {/* Resend */}
      <TouchableOpacity
        onPress={onResend}
        disabled={resending}
        className="mt-8 items-center"
      >
        {resending ? (
          <ActivityIndicator size="small" color={colors.primary} />
        ) : (
          <Text style={{ color: colors.textMuted }} className="text-[11px] font-medium tracking-wide">
            Didn't receive? <Text style={{ color: colors.primary }} className="font-bold">Resend OTP</Text>
          </Text>
        )}
      </TouchableOpacity>

      {/* Back */}
      <TouchableOpacity onPress={onBack} className="mt-6 items-center">
        <Text style={{ color: colors.textMuted }} className="text-[11px] font-medium tracking-wide">Back to Signup</Text>
      </TouchableOpacity>
    </View>
  );
}
