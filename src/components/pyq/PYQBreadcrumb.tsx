import { Ionicons } from '@expo/vector-icons';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

interface PYQBreadcrumbProps {
  path: string[];
  searchQuery: string;
  onNavigate: (path: string[]) => void;
}

export default function PYQBreadcrumb({ path, searchQuery, onNavigate }: PYQBreadcrumbProps) {
  const { colors } = useTheme();
  if (searchQuery.length > 0) return null;

  return (
    <View className="mb-4 mt-2 px-6">
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row py-1">
        <TouchableOpacity onPress={() => onNavigate([])} className="flex-row items-center">
          <Ionicons name="home" size={18} color={path.length === 0 ? colors.primary : colors.textMuted} />
        </TouchableOpacity>
        {path.map((p, idx) => (
          <View key={idx} className="flex-row items-center ml-3">
            <Ionicons name="chevron-forward" size={12} color={colors.textMuted} />
            <TouchableOpacity onPress={() => onNavigate(path.slice(0, idx + 1))} className="ml-3">
              <Text
                style={{ color: idx === path.length - 1 ? colors.primary : colors.text }}
                className="text-xs font-bold tracking-widest uppercase"
              >
                {p.substring(0, 10)}{p.length > 10 ? '...' : ''}
              </Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
