import { ActivityIndicator, GestureResponderEvent, Text, TouchableOpacity } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

interface ButtonProps {
  title?: string;
  children?: React.ReactNode;
  onPress: (event: GestureResponderEvent) => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'outlined';
  className?: string;
  style?: any;
  textClassName?: string;
}

export default function Button({
  title,
  children,
  onPress,
  loading = false,
  disabled = false,
  variant = 'primary',
  className = '',
  style = {},
  textClassName = ''
}: ButtonProps) {
  const { colors } = useTheme();

  const isOutlined = variant === 'outlined';

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={loading || disabled}
      activeOpacity={0.8}
      style={[
        {
          backgroundColor: isOutlined ? 'transparent' : colors.primary,
          borderWidth: isOutlined ? 2 : 0,
          borderColor: colors.primary,
        },
        style
      ]}
      className={`py-3 px-6 rounded-xl flex-row justify-center items-center ${(loading || disabled) ? 'opacity-70' : ''} ${className}`}
    >
      {loading ? (
        <ActivityIndicator color={isOutlined ? colors.primary : '#ffffff'} />
      ) : (
        children || (
          <Text 
            style={{ color: isOutlined ? colors.primary : '#ffffff' }}
            className={`text-center font-bold text-lg ${textClassName}`}
          >
            {title}
          </Text>
        )
      )}
    </TouchableOpacity>
  );
}
