import { Ionicons } from '@expo/vector-icons';
import { Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

const COURSE_ICON_MAP: Record<string, string> = {
  'B.Tech': 'cog-outline',
  'B.Pharm': 'medkit-outline',
  'BCA': 'code-slash-outline',
  'BBA': 'business-outline',
  'MCA': 'terminal-outline',
  'MBA': 'briefcase-outline',
};

interface PYQCollectionsProps {
  stats: Record<string, number>;
  onNavigateToPYQ: (course: string) => void;
}

export default function PYQCollections({ stats, onNavigateToPYQ }: PYQCollectionsProps) {
  const { colors } = useTheme();

  return (
    <View className="mt-12 px-6">


      <View className="flex-row flex-wrap justify-between">
        {Object.entries(stats).map(([course, count]) => {
          const iconName = COURSE_ICON_MAP[course] || 'book-outline';

          return (
            <TouchableOpacity
              key={course}
              onPress={() => onNavigateToPYQ(course)}
              activeOpacity={0.9}
              className="w-[48%] mb-4 p-6 rounded-[24px] border justify-between relative overflow-hidden"
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.border,
                elevation: 5,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.08,
                shadowRadius: 12
              }}
            >
              {/* Action Arrow */}
              <View className="absolute top-4 right-4 w-9 h-9 rounded-full items-center justify-center z-10" style={{ backgroundColor: `${colors.primary}15` }}>
                <Ionicons name="arrow-up" size={16} color={colors.primary} style={{ transform: [{ rotate: '45deg' }] }} />
              </View>

              <View className="h-16 w-16 rounded-2xl items-center justify-center mb-6" style={{ backgroundColor: `${colors.primary}10` }}>
                <Ionicons name={iconName as any} size={32} color={colors.primary} />
              </View>

              <View>
                <Text className="text-sm font-black tracking-tight mb-1 uppercase" style={{ color: colors.text }}>{course}</Text>
                <Text className="text-[10px] leading-4 font-medium opacity-50" style={{ color: colors.text }}>
                  {count}+ Verified Files • Archive
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}
