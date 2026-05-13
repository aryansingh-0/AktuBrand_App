import { Ionicons } from '@expo/vector-icons';
import { Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

interface CachedEntry {
  rollNo: string;
  timestamp: number;
}

interface ResultHistoryListProps {
  cachedResults: CachedEntry[];
  onOpen: (rn: string) => void;
  onDelete: (rn: string) => void;
  formatHistoryTime: (ts: number) => string;
}

export default function ResultHistoryList({
  cachedResults,
  onOpen,
  onDelete,
  formatHistoryTime
}: ResultHistoryListProps) {
  const { colors } = useTheme();

  return (
    <View className="">
      <View className="flex-row items-center justify-between mb-8">
        <View className="flex-row items-center">
          <View className="w-1 h-4 rounded-full mr-3" style={{ backgroundColor: colors.primary }} />
          <Text className="text-[10px] font-black uppercase tracking-[4px] opacity-40" style={{ color: colors.textMuted }}>
            Recent Searches
          </Text>
        </View>
        {cachedResults.length > 0 && (
          <View style={{ backgroundColor: `${colors.primary}10` }} className="px-3 py-1 rounded-full">
            <Text className="text-[9px] font-black tracking-widest" style={{ color: colors.primary }}>
              {cachedResults.length} RECORDS
            </Text>
          </View>
        )}
      </View>

      {cachedResults.length === 0 ? (
        <View className="items-center py-20 rounded-[40px] border border-dashed" style={{ borderColor: colors.border }}>
          <View className="p-6 rounded-3xl mb-6" style={{ backgroundColor: `${colors.textMuted}05` }}>
            <Ionicons name="receipt-outline" size={32} color={colors.border} />
          </View>
          <Text style={{ color: colors.textMuted }} className="text-[10px] font-black tracking-[4px] uppercase opacity-30">
            No history found
          </Text>
        </View>
      ) : (
        <View className="space-y-3">
          {cachedResults.map((item, index) => (
            <TouchableOpacity
              key={item.rollNo + index}
              onPress={() => onOpen(item.rollNo)}
              activeOpacity={0.7}
              className="flex-row items-center py-5 border-b"
              style={{ borderBottomColor: colors.border }}
            >
              <View style={{ backgroundColor: `${colors.primary}10` }} className="w-12 h-12 rounded-2xl items-center justify-center mr-5">
                <Ionicons name="document-text" size={20} color={colors.primary} />
              </View>
              <View className="flex-1">
                <Text className="font-black text-sm tracking-tight" style={{ color: colors.text }}>
                  {item.rollNo}
                </Text>
                <Text className="text-[10px] font-medium mt-1 opacity-60" style={{ color: colors.textMuted }}>
                  Checked {formatHistoryTime(item.timestamp)}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => onDelete(item.rollNo)}
                className="w-10 h-10 rounded-full items-center justify-center mr-2"
                style={{ backgroundColor: '#fee2e2' }} // light red background
              >
                <Ionicons name="trash-outline" size={18} color="#ef4444" />
              </TouchableOpacity>
              <Ionicons name="chevron-forward" size={18} color={colors.primary} />
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>

  );
}
