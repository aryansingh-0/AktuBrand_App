import { Ionicons } from '@expo/vector-icons';
import { Text, TouchableOpacity, View } from 'react-native';

interface NowPlayingBarProps {
  onPress: () => void;
}

import { useTheme } from '../../context/ThemeContext';

export default function NowPlayingBar({ onPress }: NowPlayingBarProps) {
  const { colors } = useTheme();

  return (
    <View className="absolute bottom-[20px] left-5 right-5 z-20">
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.9}
        style={{ backgroundColor: colors.surface, borderColor: colors.border }}
        className="w-full rounded-[24px] overflow-hidden border"
      >
        <View className="p-4 flex-row items-center justify-between">
          <View className="flex-row items-center flex-1">
            <View 
              style={{ backgroundColor: `${colors.primary}33`, borderColor: `${colors.primary}50` }}
              className="w-12 h-12 rounded-xl items-center justify-center mr-4 shadow-sm border"
            >
              <Ionicons name="document-text" size={22} color={colors.primary} />
            </View>
            <View className="flex-1">
              <Text style={{ color: colors.text }} className="font-bold text-sm">Check Live Results</Text>
              <Text style={{ color: colors.textMuted }} className="text-[11px] mt-0.5" numberOfLines={1}>
                University Portal Gateway
              </Text>
            </View>
          </View>
          <View className="flex-row items-center">
            <Ionicons name="flash" size={20} color={colors.primary} style={{ marginRight: 12 }} />
            <Ionicons name="play" size={24} color={colors.text} />
          </View>
        </View>
        {/* Progress bar */}
        <View style={{ backgroundColor: colors.background }} className="h-[2px] w-full">
          <View style={{ backgroundColor: colors.primary }} className="h-full w-1/3" />
        </View>
      </TouchableOpacity>
    </View>
  );
}
