import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Modal, Text, TouchableOpacity, View, StyleSheet, Dimensions } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { BlurView } from 'expo-blur';
import Animated, { 
  FadeIn, 
  withSequence, 
  withTiming, 
  withDelay,
} from 'react-native-reanimated';

const { width } = Dimensions.get('window');

export type EliteModalType = 'success' | 'error' | 'info' | 'warning' | 'destructive' | 'confirm';

interface EliteModalProps {
  visible: boolean;
  title: string;
  message: string;
  type?: EliteModalType;
  onConfirm?: () => void;
  onClose: () => void;
  confirmText?: string;
  cancelText?: string;
  confirmIcon?: any;
  cancelIcon?: any;
  icon?: keyof typeof Ionicons.glyphMap;
}

// 💥 Custom "Pop and Shake" Entering Animation
const PopAndShake = () => {
    'worklet';
    const animations = {
      transform: [
        { scale: withSequence(withTiming(0, { duration: 0 }), withTiming(1, { duration: 300 })) },
        { translateX: withSequence(
            withDelay(300, withTiming(0, { duration: 0 })),
            withTiming(-10, { duration: 50 }),
            withTiming(10, { duration: 50 }),
            withTiming(-5, { duration: 50 }),
            withTiming(5, { duration: 50 }),
            withTiming(0, { duration: 50 })
          ) 
        }
      ],
      opacity: withTiming(1, { duration: 200 }),
    };
    const initialValues = {
      transform: [{ scale: 0 }, { translateX: 0 }],
      opacity: 0,
    };
    return {
      initialValues,
      animations,
    };
};

export default function EliteModal({
  visible,
  title,
  message,
  type = 'info',
  onConfirm,
  onClose,
  confirmText,
  cancelText = 'Cancel',
  confirmIcon,
  cancelIcon,
  icon: customIcon
}: EliteModalProps) {
  const { colors, theme } = useTheme();

  const getThemeConfig = () => {
    switch (type) {
      case 'success': return { icon: 'checkmark-circle' as const, color: '#10b981', label: confirmText || 'AWESOME' };
      case 'error': return { icon: 'alert-circle' as const, color: '#ef4444', label: confirmText || 'GOT IT' };
      case 'destructive': return { icon: 'trash-outline' as const, color: '#ef4444', label: confirmText || 'DELETE' };
      case 'warning': return { icon: 'warning-outline' as const, color: '#f59e0b', label: confirmText || 'CONTINUE' };
      case 'confirm': return { icon: 'help-circle-outline' as const, color: colors.primary, label: confirmText || 'CONFIRM' };
      default: return { icon: 'information-circle-outline' as const, color: colors.primary, label: confirmText || 'OKAY' };
    }
  };

  const config = getThemeConfig();
  const iconName = customIcon || config.icon;
  const isDual = !!onConfirm;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        {/* 🌫️ Frosted Background */}
        <Animated.View 
            entering={FadeIn.duration(400)}
            style={StyleSheet.absoluteFill}
        >
          <BlurView 
            intensity={theme === 'dark' ? 40 : 60} 
            tint={theme === 'dark' ? 'dark' : 'light'} 
            style={StyleSheet.absoluteFill} 
          />
          <View style={{ flex: 1, backgroundColor: theme === 'dark' ? 'rgba(0,0,0,0.5)' : 'rgba(0,0,0,0.1)' }} />
        </Animated.View>
        
        <Animated.View
          entering={PopAndShake}
          style={{ 
            backgroundColor: colors.surface,
            borderColor: colors.border,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 12 },
            shadowOpacity: 0.15,
            shadowRadius: 24,
            elevation: 15
          }}
          className="w-full max-w-[320px] rounded-[36px] p-8 items-center overflow-hidden border"
        >
          {/* ✖️ Circular Close Icon - Top Right */}
          <TouchableOpacity 
            onPress={onClose}
            className="absolute top-6 right-6 z-20 w-10 h-10 rounded-full items-center justify-center border"
            style={{ backgroundColor: `${colors.primary}10`, borderColor: `${colors.primary}20` }}
            activeOpacity={0.7}
          >
            <Ionicons name="close-outline" size={20} color={colors.primary} />
          </TouchableOpacity>

          {/* 💎 Background Decorative Icon */}
          <View className="absolute -top-10 -right-10 opacity-[0.03]">
             <Ionicons name={iconName} size={200} color={config.color} />
          </View>

          <View 
            style={{ backgroundColor: `${config.color}15` }}
            className="w-16 h-16 rounded-2xl justify-center items-center mb-6"
          >
            <Ionicons name={iconName} size={32} color={config.color} />
          </View>

          <Text style={{ color: colors.text }} className="text-lg font-black mb-2 text-center uppercase tracking-widest">
            {title}
          </Text>
          <Text style={{ color: colors.textMuted }} className="text-[11px] text-center mb-8 leading-5 px-2 font-medium">
            {message}
          </Text>

          <View style={{ flexDirection: isDual ? 'row' : 'column' }} className={`w-full ${isDual ? 'gap-3' : 'space-y-3'}`}>
            {isDual && (
              <TouchableOpacity
                onPress={onClose}
                activeOpacity={0.7}
                style={{ borderColor: colors.border }}
                className="flex-1 py-4 rounded-2xl items-center justify-center border flex-row"
              >
                {cancelIcon && <Ionicons name={cancelIcon} size={14} color={colors.textMuted} style={{ marginRight: 8 }} />}
                <Text style={{ color: colors.textMuted }} className="font-bold tracking-widest text-[9px] uppercase">
                  {cancelText}
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              onPress={() => {
                if (onConfirm) onConfirm();
                else onClose();
              }}
              activeOpacity={0.8}
              style={{ backgroundColor: config.color }}
              className={`${isDual ? 'flex-1' : 'w-full'} py-4 rounded-2xl items-center justify-center shadow-lg flex-row`}
            >
              {confirmIcon && <Ionicons name={confirmIcon} size={14} color="#fff" style={{ marginRight: 8 }} />}
              <Text className="text-white font-black tracking-widest text-[9px] uppercase">
                {config.label}
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24
  }
});
