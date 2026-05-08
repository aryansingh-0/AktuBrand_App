import { Ionicons } from '@expo/vector-icons';
import { Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useTheme } from '../../context/ThemeContext';

interface FolderItemProps {
  item: { name: string; type: string };
  pathLength: number;
  onPress: (item: any) => void;
}

export default function FolderItem({ item, pathLength, onPress }: FolderItemProps) {
  const { colors } = useTheme();
  const iconName =
    pathLength === 0 ? 'school' : pathLength === 1 ? 'bookmarks' : 'calendar';
  const subtitle =
    pathLength === 0 ? 'Course Folder' : pathLength === 1 ? 'Semester' : 'Yearly Paper';

  return (
    <Animated.View entering={FadeIn.duration(300)}>
      <TouchableOpacity
        onPress={() => onPress(item)}
        activeOpacity={0.7}
        className="mb-3 mx-6 rounded-2xl overflow-hidden border"
        style={{ backgroundColor: colors.surface, borderColor: colors.border }}
      >
        <View className="flex-row items-center justify-between p-4">
          <View className="flex-row items-center flex-1">
            <View 
              className="w-12 h-12 rounded-xl justify-center items-center mr-4 border"
              style={{ backgroundColor: `${colors.primary}15`, borderColor: `${colors.primary}30` }}
            >
              <Ionicons name={iconName as any} size={22} color={colors.primary} />
            </View>
            <View>
              <Text className="text-sm font-bold tracking-wide" style={{ color: colors.text }}>{item.name}</Text>
              <Text className="text-[9px] tracking-[2px] mt-1 font-black uppercase" style={{ color: colors.textMuted }}>
                {subtitle}
              </Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}
