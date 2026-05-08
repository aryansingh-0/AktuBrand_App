import { Ionicons } from '@expo/vector-icons';
import { Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

const UPCOMING_TOOLS = [
  { 
    title: 'Schedules', 
    icon: 'calendar-outline',
    description: 'Live tracking of upcoming exam dates and academic timelines.'
  },
  { 
    title: 'Syllabus', 
    icon: 'book-outline',
    description: 'Comprehensive course structures and credit info for all streams.'
  },
];

export default function CategoryGrid() {
  const { colors } = useTheme();

  return (
    <View className="px-6 pb-20">
      <View className="flex-row flex-wrap justify-between">
        {UPCOMING_TOOLS.map((tool) => (
          <TouchableOpacity 
            key={tool.title} 
            activeOpacity={0.7}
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
            {/* Action Status Tag */}
            <View className="absolute top-4 right-4 px-2 py-1 rounded-full" style={{ backgroundColor: `${colors.primary}10` }}>
              <Text style={{ color: colors.primary }} className="text-[7px] font-black tracking-widest uppercase">Soon</Text>
            </View>

            <View style={{ backgroundColor: `${colors.primary}10` }} className="h-16 w-16 rounded-2xl items-center justify-center mb-6">
              <Ionicons name={tool.icon as any} size={32} color={colors.primary} />
            </View>

            <View>
              <Text className="text-sm font-black tracking-tight mb-1 uppercase" style={{ color: colors.text }}>{tool.title}</Text>
              <Text className="text-[10px] leading-4 font-medium opacity-50" style={{ color: colors.text }}>
                {tool.description}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}
