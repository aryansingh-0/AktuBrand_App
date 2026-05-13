import { Ionicons } from '@expo/vector-icons';
import { Text, TouchableOpacity, View } from 'react-native';

interface PlaybackControlsProps {
  onFetch: () => void;
  onToggleHistory: () => void;
  showHistory: boolean;
  onSkipBack: () => void;
  onSkipForward: () => void;
  loading?: boolean;
  disabled?: boolean;
}

import { useTheme } from '../../context/ThemeContext';
import { ActivityIndicator } from 'react-native';

export default function PlaybackControls({
  onFetch,
  onToggleHistory,
  showHistory,
  onSkipBack,
  onSkipForward,
  loading = false,
  disabled = false,
}: PlaybackControlsProps) {
  const { colors } = useTheme();

  return (
    <>
      <View className="flex-row items-center justify-center gap-6 mb-4">

        {/* Skip Back */}
        <TouchableOpacity className="p-2" onPress={onSkipBack}>
          <Ionicons name="play-skip-back" size={24} color={colors.text} />
        </TouchableOpacity>

        {/* FETCH — Big Play Button */}
        <TouchableOpacity
          onPress={onFetch}
          activeOpacity={0.85}
          disabled={loading || disabled}
          className="w-[68px] h-[68px] rounded-full items-center justify-center shadow-lg"
          style={{
            backgroundColor: colors.primary,
            shadowColor: colors.primary,
            opacity: (loading || disabled) ? 0.6 : 1,
          }}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Ionicons name="school-sharp" size={30} color="#fff" />
          )}
        </TouchableOpacity>

        {/* Skip Forward */}
        <TouchableOpacity className="p-2" onPress={onSkipForward}>
          <Ionicons name="play-skip-forward" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      <Text style={{ color: colors.textMuted }} className="text-center text-[9px] font-black tracking-[4px] mt-1 uppercase">
        Tap icon to sync academic record
      </Text>
    </>
  );
}
