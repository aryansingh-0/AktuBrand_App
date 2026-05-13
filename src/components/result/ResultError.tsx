import { Ionicons } from '@expo/vector-icons';
import { Text, TouchableOpacity, View } from 'react-native';
import TurnstileCaptcha from '../ui/TurnstileCaptcha';

interface ResultErrorProps {
  error: string;
  onRetry: () => void;
  onSupport: () => void;
  showCaptcha?: boolean;
  SITE_KEY?: string;
  onVerify?: (token: string) => void;
  onCaptchaError?: () => void;
}

import { useTheme } from '../../context/ThemeContext';

export default function ResultError({ 
  error, 
  onRetry, 
  onSupport,
  showCaptcha = false,
  SITE_KEY = '',
  onVerify = () => {},
  onCaptchaError = () => {},
}: ResultErrorProps) {
  const { colors } = useTheme();

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.background,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 32,
      }}
    >
      <Ionicons name="alert-circle-outline" size={60} color={colors.error} />
      <Text
        style={{
          color: colors.error,
          textAlign: 'center',
          fontWeight: 'bold',
          marginTop: 16,
          fontSize: 13,
          paddingHorizontal: 16,
          lineHeight: 22,
        }}
      >
        {error}
      </Text>

      {showCaptcha && (
        <View style={{ width: '100%', marginTop: 20 }}>
          <TurnstileCaptcha
            siteKey={SITE_KEY}
            onVerify={onVerify}
            onError={onCaptchaError}
          />
        </View>
      )}

      <TouchableOpacity
        style={{
          marginTop: showCaptcha ? 16 : 32,
          backgroundColor: colors.primary,
          paddingHorizontal: 40,
          paddingVertical: 16,
          borderRadius: 50,
          opacity: showCaptcha ? 0.6 : 1,
        }}
        onPress={onRetry}
        disabled={showCaptcha}
      >
        <Text style={{ color: '#ffffff', fontWeight: '900', letterSpacing: 1.5, fontSize: 12 }}>
          {showCaptcha ? 'VERIFY & FETCH' : 'RETRY FETCH'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}
