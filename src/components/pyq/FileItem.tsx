import { Ionicons } from '@expo/vector-icons';
import { Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useTheme } from '../../context/ThemeContext';

interface FileItemProps {
  item: {
    displayName: string;
    url: string;
    name: string;
  };
  onPress: (item: any) => void;
}

export default function FileItem({ item, onPress }: FileItemProps) {
  const { colors } = useTheme();

  return (
    <Animated.View entering={FadeIn.duration(300)}>
      <TouchableOpacity
        onPress={() => onPress(item)}
        activeOpacity={0.7}
        className="mb-3 mx-6 rounded-2xl border overflow-hidden"
        style={{ backgroundColor: colors.surface, borderColor: colors.border }}
      >
        <View className="flex-row items-center p-4">
          <View style={{ backgroundColor: `${colors.primary}15` }} className="w-12 h-12 rounded-xl justify-center items-center mr-4">
            <Ionicons name="document-text" size={22} color={colors.primary} />
          </View>
          <View className="flex-1 mr-2">
            <Text className="text-sm font-bold tracking-wide mb-1" style={{ color: colors.text }} numberOfLines={2}>
              {item?.displayName || 'Document'}
            </Text>
            <Text style={{ color: colors.primary }} className="text-[9px] font-black uppercase tracking-[2px]">PDF DOCUMENT</Text>
          </View>
          <TouchableOpacity
            onPress={() => onPress(item)}
            className="w-10 h-10 rounded-full items-center justify-center ml-2 border"
            style={{ backgroundColor: colors.surfaceLight, borderColor: colors.border }}
          >
            <Ionicons name="cloud-download-outline" size={18} color={colors.text} />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}
