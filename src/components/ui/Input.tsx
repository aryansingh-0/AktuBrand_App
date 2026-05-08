import { Text, TextInput, TextInputProps, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  className?: string;
}

export default function Input({ label, error, className = '', ...props }: InputProps) {
  const { colors } = useTheme();

  return (
    <View className={`mb-4 ${className}`}>
      {label && <Text className="mb-2 font-medium" style={{ color: colors.text }}>{label}</Text>}
      <TextInput
        placeholderTextColor={colors.textMuted}
        style={{ 
          backgroundColor: colors.surfaceLight, 
          borderColor: error ? colors.error : colors.border,
          color: colors.text
        }}
        className="border rounded-2xl px-4 py-3 font-semibold"
        {...props}
      />
      {error && <Text style={{ color: colors.error }} className="text-sm mt-1">{error}</Text>}
    </View>
  );
}
