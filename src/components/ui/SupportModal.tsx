import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Animated, Modal, StyleSheet, Text, TouchableOpacity, View, Linking } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import React, { useEffect, useRef } from 'react';

interface SupportModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  message?: string;
  buttonText?: string;
}

export default function SupportModal({
  visible,
  onClose,
  title = "❤️ Enjoying the app?",
  message = "We are currently running this app at a loss due to server costs, and ads are not enough to sustain it. If this app has helped you, please consider supporting us.",
  buttonText = "Support the App ❤️"
}: SupportModalProps) {
  const { colors, theme } = useTheme();
  const { user } = useAuth();
  const isDark = theme === 'dark';
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scaleAnim, { toValue: 1, tensor: 40, friction: 8, useNativeDriver: true }),
        Animated.timing(opacityAnim, { toValue: 1, duration: 250, useNativeDriver: true })
      ]).start();
    } else {
      scaleAnim.setValue(0);
      opacityAnim.setValue(0);
    }
  }, [visible]);

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent>
      <View style={{ flex: 1 }}>
        <BlurView
          intensity={90}
          tint={theme === 'dark' ? 'dark' : 'light'}
          style={StyleSheet.absoluteFill}
        />
        <View className={`absolute inset-0 ${theme === 'dark' ? 'bg-black/60' : 'bg-black/20'}`} />
        <View className="flex-1 justify-center items-center p-6">
          <Animated.View
            style={{ transform: [{ scale: scaleAnim }], opacity: opacityAnim, borderColor: colors.border }}
            className="w-full max-w-[360px] rounded-[32px] overflow-hidden border shadow-2xl"
          >
            <LinearGradient colors={[colors.surface, colors.background]} className="p-8 items-center">
              <View
                style={{ backgroundColor: `${colors.primary}1a`, borderColor: `${colors.primary}33` }}
                className="w-16 h-16 rounded-2xl justify-center items-center mb-5 border"
              >
                <Ionicons name="heart" size={32} color={colors.primary} />
              </View>

              <Text style={{ color: colors.text }} className="text-xl font-black mb-3 text-center">{title}</Text>
              
              <Text style={{ color: colors.textMuted }} className="text-center text-[12px] leading-6 mb-8 px-2">
                {message}
              </Text>

              <TouchableOpacity 
                activeOpacity={0.8} 
                className="w-full mb-4" 
                onPress={() => {
                  const emailParam = user?.email ? `?email=${encodeURIComponent(user.email)}` : '';
                  Linking.openURL(`https://aktubrand.vercel.app/app/supportus${emailParam}`);
                  onClose();
                }}
              >
                <LinearGradient
                  colors={['#ea580c', '#f97316']}
                  className="px-8 py-4 rounded-xl w-full justify-center items-center shadow-lg"
                >
                  <Text className="text-white font-black tracking-widest text-[11px] uppercase">{buttonText}</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity onPress={onClose}>
                <Text style={{ color: colors.textMuted }} className="text-[10px] font-bold uppercase tracking-[2px]">Maybe Later</Text>
              </TouchableOpacity>
            </LinearGradient>
          </Animated.View>
        </View>
      </View>
    </Modal>
  );
}
