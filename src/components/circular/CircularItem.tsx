import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTheme } from '../../context/ThemeContext';

interface CircularItemProps {
  item: any;
  index: number;
  activeTab: 'all' | 'saved';
  isSaved: boolean;
  onPress: (item: any) => void;
  onShare: (item: any) => void;
  onSave: (item: any) => void;
  onRemove?: (id: string) => void;
}

const CircularItem: React.FC<CircularItemProps> = ({
  item,
  index,
  activeTab,
  isSaved,
  onPress,
  onShare,
  onSave,
  onRemove,
}) => {
  const { colors, theme } = useTheme();

  if (!item) return null;

  const displayTitle = item.title || 'Official Update';
  const displayDate = item.postedOn || item.date || 'Recent';

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 50).duration(400)}
      className="mb-6"
    >
      <View
        className="overflow-hidden rounded-[32px]"
        style={{
          backgroundColor: theme === 'dark' ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)',
          borderWidth: 1,
          borderColor: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
        }}
      >
        <View className="p-6">
          <View className="flex-row items-center mb-5">
            <View
              className="h-9 w-9 rounded-full items-center justify-center"
              style={{ backgroundColor: activeTab === 'saved' ? '#3b82f620' : `${colors.primary}20` }}
            >
              <Ionicons 
                name={activeTab === 'saved' ? "bookmark" : "notifications"} 
                size={16} 
                color={activeTab === 'saved' ? '#3b82f6' : colors.primary} 
              />
            </View>
            <View className="ml-3 flex-1">
              <Text className="text-[10px] font-black uppercase tracking-[2px]" style={{ color: colors.primary }}>
                {activeTab === 'all' ? 'Official Release' : 'Stored Locally'}
              </Text>
            </View>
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
            backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(255, 255, 255, 0.9)',
            borderTopWidth: 1,
            borderTopColor: theme === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)',
          }}
        >
          <Text 
            className="text-[10px] font-black uppercase tracking-[3px] mr-2" 
            style={{ color: colors.primary }}
          >
            View Document
          </Text>
          <Ionicons name="arrow-forward" size={14} color={colors.primary} />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

export default CircularItem;
