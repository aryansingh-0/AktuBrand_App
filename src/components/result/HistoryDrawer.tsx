import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { Animated, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { PanGestureHandler, PanGestureHandlerStateChangeEvent } from 'react-native-gesture-handler';
import { useTheme } from '../../context/ThemeContext';
import {
  deleteCachedResult,
  getAllCachedRollNumbers,
  getCachedResult
} from '../../utils/storage';

interface CachedEntry {
  rollNo: string;
  timestamp: number;
}

interface HistoryDrawerProps {
  drawerHeight: Animated.Value;
  showHistory: boolean;
  onToggle: () => void;
  onOpen: (rn: string) => void;
  onGestureEvent: any;
  onGestureStateChange: (event: PanGestureHandlerStateChangeEvent) => void;
}

const formatHistoryTime = (ts: number) => {
  const diff = new Date().getTime() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
};

export default function HistoryDrawer({
  drawerHeight,
  showHistory,
  onToggle,
  onOpen,
  onGestureEvent,
  onGestureStateChange,
}: HistoryDrawerProps) {
  const [cachedResults, setCachedResults] = useState<CachedEntry[]>([]);
  const { theme, colors } = useTheme();

  const loadHistory = useCallback(async () => {
    const all = await getAllCachedRollNumbers();
    const entries: CachedEntry[] = [];
    for (const rn of all) {
      const c = await getCachedResult(rn);
      if (c) entries.push({ rollNo: rn, timestamp: c.timestamp });
    }
    entries.sort((a, b) => b.timestamp - a.timestamp);
    setCachedResults(entries);
  }, []);

  useFocusEffect(useCallback(() => {
    loadHistory();
  }, [loadHistory]));

  const handleDelete = async (rn: string) => {
    await deleteCachedResult(rn);
    loadHistory();
  };
  return (
    <PanGestureHandler
      onGestureEvent={onGestureEvent}
      onHandlerStateChange={onGestureStateChange}
    >
      <Animated.View
        style={{
          height: drawerHeight,
          backgroundColor: theme === 'dark' ? '#1c1612' : '#ffffff', // Distinct from #100c08 (dark) and #f1f5f9 (light)
          borderTopLeftRadius: 32,
          borderTopRightRadius: 32,
          borderTopWidth: 1.5,
          borderLeftWidth: 1.5,
          borderRightWidth: 1.5,
          borderBottomWidth: 0,
          borderColor: theme === 'dark' ? 'rgba(217, 105, 35, 0.25)' : 'rgba(217, 105, 35, 0.15)', // Subtle primary tint on borders
          overflow: 'hidden',
          zIndex: 10,

          // ✨ Requested Shadow/Light Effects
          elevation: 50,
          shadowColor: theme === 'dark' ? colors.primary : '#2d1a0f', // Orange glow in dark, dark-orange mix in light
          shadowOffset: { width: 0, height: -10 }, // Shadow going UP
          shadowOpacity: theme === 'dark' ? 0.5 : 0.25,
          shadowRadius: 15,
        }}
      >
        {/* Handle UI (only visual now) */}
        <TouchableOpacity
          onPress={onToggle}
          activeOpacity={0.7}
          className="items-center pt-3 pb-2"
          style={{ backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.02)' }}
        >
          <View className="w-10 h-1 rounded-full mb-2" style={{ backgroundColor: colors.border }} />
          <View className="flex-row items-center">
            <Ionicons name={showHistory ? 'chevron-down' : 'chevron-up'} size={14} color={colors.textMuted} />
            <Text className="text-[10px] font-black tracking-[3px] ml-2" style={{ color: colors.textMuted }}>
              {showHistory ? 'HIDE' : 'HISTORY'} • {cachedResults.length} SAVED
            </Text>
          </View>
        </TouchableOpacity>

        {/* Scrollable Content */}
        <ScrollView
          className="flex-1 px-5"
          showsVerticalScrollIndicator={false}
          nestedScrollEnabled
          scrollEnabled={showHistory} // 👈 important
        >
          {cachedResults.length === 0 ? (
            <View className="items-center py-12">
              <Ionicons name="disc-outline" size={40} color={colors.border} />
              <Text style={{ color: colors.textMuted }} className="text-xs font-bold mt-3 tracking-wider">
                NO HISTORY YET
              </Text>
              <Text style={{ color: colors.textMuted, opacity: 0.7 }} className="text-[10px] mt-1">
                Fetched results will appear here
              </Text>
            </View>
          ) : (
            cachedResults.map((item, index) => (
              <TouchableOpacity
                key={item.rollNo + index}
                onPress={() => onOpen(item.rollNo)}
                activeOpacity={0.7}
                className="flex-row items-center py-3 border-b"
                style={{ borderBottomColor: colors.border }}
              >
                <Text className="font-black text-xs w-7 text-center" style={{ color: colors.textMuted }}>
                  {index + 1}
                </Text>

                <View style={{ backgroundColor: `${colors.primary}15` }} className="w-9 h-9 rounded-xl items-center justify-center mx-3">
                  <Ionicons name="document-text" size={16} color={colors.primary} />
                </View>

                <View className="flex-1">
                  <Text className="font-bold text-sm tracking-wider" style={{ color: colors.text }}>
                    {item.rollNo}
                  </Text>
                  <Text className="text-[9px] font-semibold mt-0.5" style={{ color: colors.textMuted }}>
                    {formatHistoryTime(item.timestamp)}
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={() => handleDelete(item.rollNo)}
                  className="p-2 mr-1"
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Ionicons name="trash-outline" size={16} color={colors.textMuted} />
                </TouchableOpacity>

                <Ionicons name="play-circle" size={24} color={colors.primary} />
              </TouchableOpacity>
            ))
          )}

          <View style={{ height: 20 }} />
        </ScrollView>
      </Animated.View>
    </PanGestureHandler>
  );
}