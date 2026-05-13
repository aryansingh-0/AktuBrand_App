import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useNavigationState } from '@react-navigation/native';

import { Image, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { useHeader } from '../../context/HeaderContext';


import { useTheme } from '../../context/ThemeContext';

const BOY_IMG = require('../../../assets/customImage/profile_boy.webp');
const GIRL_IMG = require('../../../assets/customImage/profile_girl.webp');

import { navigationRef } from '../../services/navigation';

export default React.memo(function Header(props: any) {
  const insets = useSafeAreaInsets();
  const navigation = props.navigation || (navigationRef.isReady() ? navigationRef : null);


  const { user } = useAuth();
  const { config } = useHeader();
  const { theme, colors, toggleTheme } = useTheme();
  
  if (config.hidden) return null;

  // 🛡️ Stability Guard: Ensure header height is consistent to prevent "jerk" effects during navigation
  const HEADER_HEIGHT = 65 + (Platform.OS === 'ios' ? 0 : 5);
  const paddingTop = insets.top + (Platform.OS === 'ios' ? 0 : 5);

  const {
    title,
    isResultView,
    rollNo,
    isFromCache,
    cacheDate,
    onBack,
    onPrint,
    onRefresh,
    showBack,
  } = config;

  const renderStandardHeader = () => (
    <View className="flex-row items-center justify-between h-full">
      <View className="flex-row items-center flex-1">
        {(showBack || navigation.canGoBack()) && !isResultView && (
          <TouchableOpacity
            onPress={() => onBack ? onBack() : navigation.goBack()}
            className="mr-5"
          >
            <Ionicons name={config.backIcon || "arrow-back"} size={24} color={colors.text} />
          </TouchableOpacity>
        )}

        <View className="flex-1 mr-4">
          <Text 
            className="text-sm font-black tracking-[2px] uppercase"
            style={{ color: colors.text }}
            numberOfLines={1}
            ellipsizeMode="tail"
          >
            {title || 'AKTU BRAND'}
          </Text>
        </View>
      </View>

      <View className="flex-row items-center">
        <TouchableOpacity
          onPress={toggleTheme}
          className="mr-3 h-10 w-10 items-center justify-center rounded-full border"
          style={{ backgroundColor: colors.surfaceLight, borderColor: colors.border }}
        >
          <Ionicons 
            name={theme === 'dark' ? 'sunny-outline' : 'moon-outline'} 
            size={20} 
            color={colors.text} 
          />
        </TouchableOpacity>


        <TouchableOpacity
          className="h-10 w-10 rounded-full border relative"
          style={{ backgroundColor: colors.surface, borderColor: colors.border }}
          onPress={() => navigation.navigate('Profile')}
        >
          <View className="absolute inset-0 rounded-full overflow-hidden">
            <Image
              source={user?.gender === 'girl' ? GIRL_IMG : BOY_IMG}
              className="w-full h-full"
              resizeMode="cover"
            />
          </View>
          <View 
            className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full border-2 items-center justify-center"
            style={{ backgroundColor: colors.primary, borderColor: colors.background }}
          />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderResultHeader = () => (
    <View className="flex-row items-center justify-between h-full">
      <View className="flex-row items-center">
        <TouchableOpacity
          onPress={() => onBack ? onBack() : navigation.goBack()}
          style={{ marginRight: 16 }}
        >
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </TouchableOpacity>
        <View>
          <Text style={{ color: colors.text, fontWeight: '900', fontSize: 14 }}>Roll: {rollNo}</Text>
          <Text
            style={{
              color: isFromCache ? colors.primary : colors.success,
              fontSize: 9,
              fontWeight: '900',
              textTransform: 'uppercase',
              letterSpacing: 1,
            }}
          >
            {isFromCache ? 'CACHED • ' + cacheDate : 'LIVE RESULT'}
          </Text>
        </View>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <TouchableOpacity
          onPress={onPrint}
          style={[styles.actionIcon, { backgroundColor: colors.surfaceLight }]}
        >
          <Ionicons name="print" size={18} color={colors.text} />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={onRefresh}
          className="px-4 py-2 rounded-full flex-row items-center"
          style={{ backgroundColor: colors.primary }}
        >
          <Ionicons name="refresh" size={14} color="#fff" />
          <Text className="text-white font-black text-[10px] ml-2 tracking-tighter">REFRESH</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View
      style={{
        paddingTop: paddingTop,
        height: HEADER_HEIGHT + paddingTop,
        backgroundColor: colors.background,
        zIndex: 100,
        borderBottomColor: colors.border
      }}
      className="px-6 border-b"
    >
      {isResultView ? renderResultHeader() : renderStandardHeader()}
    </View>
  );
});

const styles = StyleSheet.create({
  actionIcon: {
    padding: 8,
    borderRadius: 999,
    marginRight: 8,
  },
});
