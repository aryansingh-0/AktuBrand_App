import { Ionicons } from '@expo/vector-icons';
import { Text, TouchableOpacity, View } from 'react-native';

interface ResultErrorProps {
  error: string;
  onRetry: () => void;
  onSupport: () => void;
}

import { useTheme } from '../../context/ThemeContext';

export default function ResultError({ error, onRetry, onSupport }: ResultErrorProps) {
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
      <TouchableOpacity
        style={{
          marginTop: 32,
          backgroundColor: colors.primary,
          paddingHorizontal: 40,
          paddingVertical: 16,
          borderRadius: 50,
        }}
        onPress={onRetry}
      >
        <Text style={{ color: '#ffffff', fontWeight: '900', letterSpacing: 1.5, fontSize: 12 }}>
          RETRY FETCH
        </Text>
      </TouchableOpacity>
    </View>
  );
}
