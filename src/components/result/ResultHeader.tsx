import { Ionicons } from '@expo/vector-icons';
import { Platform, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface ResultHeaderProps {
  rollNo: string;
  isFromCache: boolean;
  cacheDate: string | null;
  onBack: () => void;
  onPrint: () => void;
  onRefresh: () => void;
  onDelete: () => void;
  loading?: boolean;
}

import { useTheme } from '../../context/ThemeContext';
import { ActivityIndicator } from 'react-native';

export default function ResultHeader({
  rollNo,
  isFromCache,
  cacheDate,
  onBack,
  onPrint,
  onRefresh,
  onDelete,
  loading = false,
}: ResultHeaderProps) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  return (
    <View
      style={{
        backgroundColor: colors.background,
        paddingTop: insets.top + (Platform.OS === 'ios' ? 8 : 12),
        paddingBottom: 12,
        paddingHorizontal: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
        zIndex: 100,
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 8 }}>
        <TouchableOpacity 
          onPress={onBack} 
          style={{ 
            marginRight: 12,
            width: 38,
            height: 38,
            borderRadius: 19,
            backgroundColor: colors.surface,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 1,
            borderColor: colors.border
          }}
        >
          <Ionicons name="arrow-back" size={20} color={colors.text} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text 
            numberOfLines={1} 
            ellipsizeMode="tail"
            style={{ color: colors.text, fontWeight: '900', fontSize: 13, textTransform: 'uppercase', letterSpacing: 0.5 }}
          >
            Roll: {rollNo}
          </Text>
          <Text
            numberOfLines={1}
            ellipsizeMode="tail"
            style={{
              color: isFromCache ? colors.primary : colors.success,
              fontSize: 9,
              fontWeight: '900',
              textTransform: 'uppercase',
              letterSpacing: 1,
              marginTop: 1,
            }}
          >
            {isFromCache ? 'CACHED • ' + cacheDate : 'LIVE RESULT'}
          </Text>
        </View>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        {isFromCache && (
          <TouchableOpacity
            onPress={onDelete}
            style={{
              backgroundColor: '#fee2e2',
              width: 38,
              height: 38,
              borderRadius: 19,
              marginRight: 8,
              borderWidth: 1,
              borderColor: '#fecaca',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Ionicons name="trash-outline" size={18} color="#ef4444" />
          </TouchableOpacity>
        )}
        <TouchableOpacity
          onPress={onPrint}
          style={{ 
            backgroundColor: colors.surface, 
            width: 38, 
            height: 38, 
            borderRadius: 19, 
            marginRight: 8, 
            borderWidth: 1, 
            borderColor: colors.border,
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <Ionicons name="print-outline" size={18} color={colors.text} />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={onRefresh}
          disabled={loading}
          style={{
            backgroundColor: colors.primary,
            paddingHorizontal: loading ? 20 : 12,
            height: 38,
            borderRadius: 19,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            shadowColor: colors.primary,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
            elevation: 5,
            opacity: loading ? 0.8 : 1,
          }}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <>
              <Ionicons name="refresh" size={14} color="#fff" />
              <Text style={{ color: 'white', fontWeight: '900', fontSize: 10, marginLeft: 6, letterSpacing: 0.5 }}>REFRESH</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>

  );
}
