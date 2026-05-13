import { Ionicons } from '@expo/vector-icons';
import React, { useEffect } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming
} from 'react-native-reanimated';
import { useTheme } from '../../context/ThemeContext';

interface CircularItemProps {
  item: any;
  index: number;
  activeTab: 'all' | 'saved';
  isSaved: boolean;
  isLatest?: boolean;
  onPress: (item: any) => void;
  onShare: (item: any) => void;
  onSave: (item: any) => void;
  onRemove?: (id: string) => void;
}

const CircularItem: React.FC<CircularItemProps> = React.memo(({
  item,
  index,
  activeTab,
  isSaved,
  isLatest,
  onPress,
  onShare,
  onSave,
  onRemove,
}) => {
  const { colors, theme } = useTheme();

  // ✨ Pulsing Animation for NEW badge
  const pulseScale = useSharedValue(1);
  const pulseOpacity = useSharedValue(1);

  useEffect(() => {
    if (isLatest) {
      pulseScale.value = withRepeat(
        withSequence(
          withTiming(1.1, { duration: 600 }),
          withTiming(1, { duration: 600 })
        ),
        -1, // infinite
        true // reverse
      );
      pulseOpacity.value = withRepeat(
        withSequence(
          withTiming(0.8, { duration: 600 }),
          withTiming(1, { duration: 600 })
        ),
        -1,
        true
      );
    }
  }, [isLatest]);

  const animatedBadgeStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
    opacity: pulseOpacity.value,
  }));

  if (!item) return null;

  const displayTitle = item.title || 'Official Update';
  const displayDate = item.postedOn || item.date || 'Recent';

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 50).duration(400)}
      className="mb-6"
    >
      <View
        className="overflow-hidden rounded-2xl"
        style={{
          backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.01)',
          borderWidth: 1,
          borderColor: theme === 'dark' ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.1)',
          elevation: 0,
        }}
      >
        <View className="p-6">
          <View className="flex-row items-center mb-5">
            <View
              className="h-9 w-9 rounded-full items-center justify-center"
              style={{ backgroundColor: activeTab === 'saved' ? '#3b82f620' : (`${colors.primary}20`) }}
            >
              <Ionicons
                name={activeTab === 'saved' ? "bookmark" : "notifications"}
                size={16}
                color={activeTab === 'saved' ? '#3b82f6' : colors.primary}
              />
            </View>
            <View className="ml-3 flex-1">
              <Text className="text-[10px] font-black uppercase tracking-[2px]" style={{ color: activeTab === 'saved' ? '#3b82f6' : colors.primary }}>
                {activeTab === 'all' ? 'Official Release' : 'Stored Locally'}
              </Text>
            </View>

            {isLatest && (activeTab === 'all') && (
              <Animated.View
                style={[
                  animatedBadgeStyle,
                  {
                    backgroundColor: '#ef4444',
                  }
                ]}
                className="px-2 py-0.5 rounded-full mr-2"
              >
                <Text className="text-[8px] font-black text-white uppercase tracking-[1px]">
                  NEW
                </Text>
              </Animated.View>
            )}

            {activeTab === 'saved' && onRemove && (
              <TouchableOpacity onPress={() => onRemove(item.id)} className="p-2">
                <Ionicons name="trash-outline" size={18} color="#ef4444" />
              </TouchableOpacity>
            )}
          </View>

          <Text
            className="text-base font-bold leading-6 mb-4"
            style={{ color: colors.text }}
            numberOfLines={3}
          >
            {displayTitle}
          </Text>

          <View className="flex-row items-center justify-between mt-2">
            <View className="flex-row items-center">
              <Ionicons name="calendar-outline" size={12} color={colors.textMuted} />
              <Text className="ml-1.5 text-[10px] font-bold" style={{ color: colors.textMuted }}>
                {displayDate}
              </Text>
            </View>

            <View className="flex-row items-center" style={{ gap: 12 }}>
              <TouchableOpacity
                onPress={() => onShare(item)}
                activeOpacity={0.7}
                className="p-2"
              >
                <Ionicons name="share-social" size={18} color={colors.textMuted} />
              </TouchableOpacity>

              {activeTab === 'all' && (
                <TouchableOpacity
                  onPress={() => onSave(item)}
                  disabled={isSaved}
                  activeOpacity={0.7}
                  className="p-2"
                >
                  <Ionicons
                    name={isSaved ? "bookmark" : "bookmark-outline"}
                    size={18}
                    color={isSaved ? colors.primary : colors.textMuted}
                  />
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>

        {/* View Action — Highlighted Bottom Bar */}
        <TouchableOpacity
          onPress={() => onPress(item)}
          activeOpacity={0.8}
          className="py-4 items-center justify-center flex-row"
          style={{
            backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.04)' : 'rgba(0, 0, 0, 0.02)',
            borderTopWidth: 1,
            borderTopColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
          }}
        >
          <Text
            className="text-[10px] font-black uppercase tracking-[3px] mr-2"
            style={{ color: colors.primary }}
          >
            View Circular
          </Text>
          <Ionicons className='-rotate-45' name="arrow-forward" size={14} color={colors.primary} />
        </TouchableOpacity>

      </View>
    </Animated.View>
  );
});

export default CircularItem;
