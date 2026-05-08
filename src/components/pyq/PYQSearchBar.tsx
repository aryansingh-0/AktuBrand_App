import { Ionicons } from '@expo/vector-icons';
import { TextInput, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

interface PYQSearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
}

export default function PYQSearchBar({ value, onChangeText }: PYQSearchBarProps) {
  const { colors } = useTheme();

  return (
    <View className="px-6 pb-2 pt-4" style={{ backgroundColor: colors.background }}>
      <View 
        className="flex-row items-center px-5 h-14 rounded-full border"
        style={{ backgroundColor: colors.surface, borderColor: colors.border }}
      >
        <Ionicons name="search" size={20} color={colors.primary} />
        <TextInput
          placeholder="Search subjects instantly..."
          placeholderTextColor={colors.textMuted}
          className="flex-1 ml-3 text-base font-medium"
          style={{ color: colors.text }}
          value={value}
          onChangeText={onChangeText}
          clearButtonMode="while-editing"
        />
      </View>
    </View>
  );
}
