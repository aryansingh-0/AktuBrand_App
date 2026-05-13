import { Ionicons } from '@expo/vector-icons';
import { Dimensions, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import EliteButton from './EliteButton';

const { width } = Dimensions.get('window');

interface CustomResultPromptProps {
  visible: boolean;
  rollNo: string;
  onViewCached: () => void;
  onFetchNew: () => void;
  onCancel: () => void;
  viewCachedTitle?: string;
  fetchNewTitle?: string;
  viewCachedIcon?: any;
  fetchNewIcon?: any;
}

import { BlurView } from 'expo-blur';
import { useTheme } from '../../context/ThemeContext';

export default function CustomResultPrompt({
  visible,
  rollNo,
  onViewCached,
  onFetchNew,
  onCancel,
  viewCachedTitle = 'VIEW ARCHIVE',
  fetchNewTitle = 'FETCH LIVE', 
  viewCachedIcon = 'archive-outline',
  fetchNewIcon = 'flash-outline'
}: CustomResultPromptProps) {
  const { colors, theme } = useTheme();

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onCancel}
      statusBarTranslucent
    >
      <View style={{ flex: 1 }}>
        <BlurView
          intensity={60}
          tint={theme === 'dark' ? 'dark' : 'light'}
          style={StyleSheet.absoluteFill}
        />
        <View className={`absolute inset-0 ${theme === 'dark' ? 'bg-black/40' : 'bg-black/10'}`} />
        <View style={styles.overlay}>
          <View 
            style={[styles.container, { backgroundColor: colors.surface, borderColor: `${colors.primary}30` }]}
            className="relative overflow-hidden"
          >
            {/* ✖️ Circular Close Icon - Top Right */}
            <TouchableOpacity 
              onPress={onCancel}
              className="absolute top-6 right-6 z-20 w-10 h-10 rounded-full items-center justify-center border"
              style={{ backgroundColor: `${colors.primary}10`, borderColor: `${colors.primary}20` }}
              activeOpacity={0.7}
            >
              <Ionicons name="close-outline" size={20} color={colors.primary} />
            </TouchableOpacity>

            {/* Header Icon */}
            <View
              style={{ backgroundColor: `${colors.primary}10` }}
              className="w-16 h-16 rounded-[24px] items-center justify-center mb-6"
            >
              <Ionicons name="sparkles" size={32} color={colors.primary} />
            </View>

            {/* Typography */}
            <Text style={{ color: colors.text }} className="text-xl font-black text-center uppercase tracking-tight mb-2">
              Result History
            </Text>
            <Text style={{ color: colors.textMuted }} className="text-[11px] text-center mb-10 px-4 leading-5 font-medium opacity-70">
              Roll number <Text style={{ color: colors.primary }} className="font-bold">{rollNo}</Text> is already saved.
            </Text>

            {/* Action Buttons - Horizontal Layout */}
            <View className="w-full flex-row gap-3">
              <EliteButton
                title={viewCachedTitle}
                icon={viewCachedIcon ? (props: any) => <Ionicons name={viewCachedIcon} {...props} /> : undefined}
                variant="secondary"
                onPress={onViewCached}
                className="flex-1"
              />
              <EliteButton
                title={fetchNewTitle}
                icon={fetchNewIcon ? (props: any) => <Ionicons name={fetchNewIcon} {...props} /> : undefined}
                onPress={onFetchNew}
                className="flex-1"
              />
            </View>

            {/* Decorative Background Icon */}
            <View pointerEvents="none" className="absolute -bottom-10 -right-10 opacity-[0.05]">
              <Ionicons name="star" size={180} color={colors.primary} />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  container: {
    width: width - 48,
    borderRadius: 40,
    padding: 32,
    alignItems: 'center',
    borderWidth: 1,
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.1,
    shadowRadius: 40,
    elevation: 10,
  },
});
