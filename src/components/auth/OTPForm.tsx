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
}

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

import { useTheme } from '../../context/ThemeContext';

export default function OTPForm({ otp, onChange, loading, resending, cooldown, onVerify, onResend, onBack }: OTPFormProps) {
  const { colors } = useTheme();
  const isCoolingDown = cooldown > 0;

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
        disabled={resending || isCoolingDown}
        className="mt-8 items-center"
      >
        {resending ? (
          <ActivityIndicator size="small" color={colors.primary} />
        ) : isCoolingDown ? (
          <View className="flex-row items-center">
            <Ionicons name="timer-outline" size={14} color={colors.primary} style={{ marginRight: 6 }} />
            <Text style={{ color: colors.textMuted }} className="text-[11px] font-medium tracking-wide">
              Resend available in{' '}
              <Text style={{ color: colors.primary }} className="font-bold">{formatTime(cooldown)}</Text>
            </Text>
          </View>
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
