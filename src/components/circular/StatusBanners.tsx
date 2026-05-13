import React from 'react';
import { TouchableOpacity, View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';

interface StatusBannerProps {
  type: 'stale' | 'storage';
  onPress?: () => void;
}

export const StatusBanner: React.FC<StatusBannerProps> = ({ type, onPress }) => {
  const { colors } = useTheme();

  if (type === 'stale') {
    return (
      <TouchableOpacity
        onPress={onPress}
        className="mb-8 p-6 rounded-[32px] bg-orange-500/5 border border-orange-500/10 flex-row items-center"
      >
        <View className="p-3 rounded-2xl bg-orange-500/20">
          <Ionicons name="sync" size={20} color="#f97316" />
        </View>
        <View className="ml-5 flex-1">
          <Text className="text-[10px] font-black uppercase tracking-wider text-orange-500 mb-1">Data is Stale</Text>
          <Text className="text-[10px] font-medium leading-4 opacity-80" style={{ color: colors.text }}>
            This list is more than 2 days old. Tap here to fetch latest circulars.
          </Text>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <View className="mb-10 p-6 rounded-[32px] bg-blue-500/5 border border-blue-500/10 flex-row items-center">
      <View className="p-3 rounded-2xl bg-blue-500/20">
        <Ionicons name="bookmark" size={20} color="#3b82f6" />
      </View>
      <View className="ml-5 flex-1">
        <Text className="text-[10px] font-black uppercase tracking-wider text-blue-500 mb-1">Storage Status</Text>
        <Text className="text-[10px] font-medium leading-4 opacity-80" style={{ color: colors.text }}>
          These circulars are pinned to your local device for instant offline viewing.
        </Text>
      </View>
    </View>
  );
};
