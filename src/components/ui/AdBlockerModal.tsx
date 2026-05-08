import React from 'react';
import { Modal, View, Text, TouchableOpacity, Linking, Platform, NativeModules, BackHandler } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import Animated, { FadeIn, SlideInUp } from 'react-native-reanimated';

interface AdBlockerModalProps {
  visible: boolean;
  onClose: () => void;
}

export default function AdBlockerModal({ visible, onClose }: AdBlockerModalProps) {
  const { colors, theme } = useTheme();

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      onRequestClose={onClose}
    >
      <Animated.View 
        entering={FadeIn.duration(300)}
        className="flex-1 justify-center items-center px-6"
        style={{ backgroundColor: 'rgba(0,0,0,0.85)' }}
      >
        <Animated.View 
          entering={SlideInUp.duration(400).springify()}
          className="w-full p-8 rounded-[40px] items-center border"
          style={{ 
            backgroundColor: colors.surface,
            borderColor: theme === 'dark' ? '#ffffff' : '#000000',
            borderWidth: 2,
            shadowColor: colors.error,
            shadowOffset: { width: 0, height: 10 },
            shadowOpacity: 0.3,
            shadowRadius: 20,
            elevation: 10
          }}
        >
          <View 
            className="h-20 w-20 rounded-full items-center justify-center mb-6"
            style={{ backgroundColor: `${colors.error}15` }}
          >
            <Ionicons name="heart-dislike" size={44} color={colors.error} />
          </View>

          <Text className="text-2xl font-black text-center mb-4" style={{ color: colors.text }}>
            Help Us Stay Alive! 🥺
          </Text>

          <Text className="text-sm leading-6 text-center mb-8" style={{ color: colors.textMuted }}>
            We noticed you're using an ad-blocker or custom DNS. {'\n\n'}
            This app is <Text className="font-bold" style={{ color: colors.primary }}>built by Degital Builder</Text> and we rely entirely on ads to pay for servers and maintenance. {'\n\n'}
            If everyone blocks ads, we won't be able to keep the app running for long. Please disable your ad-blocker or custom DNS and <Text className="font-bold" style={{ color: colors.text }}>relaunch the app</Text> to support our journey! 🙏
          </Text>

          <View className="w-full flex-row space-x-3">


            <TouchableOpacity
              onPress={() => {
                onClose();
                if (__DEV__ && NativeModules.DevSettings) {
                  NativeModules.DevSettings.reload();
                } else if (Platform.OS === 'android') {
                  BackHandler.exitApp();
                }
              }}
              className="flex-1 py-4 rounded-2xl items-center justify-center"
              style={{ backgroundColor: colors.primary }}
            >
              <Text className="text-white text-[11px] font-black uppercase tracking-widest text-center px-1">Relaunch App</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}
