import { NavigationProp, useFocusEffect } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useState } from 'react';
import { ScrollView, Switch, View, Linking } from 'react-native';
import { showInterstitialAd, showRewardedAd } from '../services/ads';
import AboutCard from '../components/profile/AboutCard';
import GenderToggle from '../components/profile/GenderToggle';
import MenuList from '../components/profile/MenuList';
import ProfileHeader from '../components/profile/ProfileHeader';
import EliteModal from '../components/ui/EliteModal';
import { useAuth } from '../context/AuthContext';
import { useHeader } from '../context/HeaderContext';
import { useNotifications } from '../context/NotificationContext';
import { useTheme } from '../context/ThemeContext';
import { MainTabParamList } from '../types/navigation';

export default function ProfileScreen({ navigation }: { navigation: NavigationProp<MainTabParamList> }) {
  const { user, logout, updateUser } = useAuth();
  const { setHeaderConfig } = useHeader();
  const { colors, theme, toggleTheme } = useTheme();
  const { isPermissionGranted, toggleNotifications } = useNotifications();
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const handleGenderToggle = async () => {
    const newGender = user?.gender === 'boy' ? 'girl' : 'boy';
    await updateUser({ gender: newGender });
  };

  useFocusEffect(useCallback(() => {
    setHeaderConfig({ title: 'PROFILE', isResultView: false, showBack: false });
  }, [setHeaderConfig]));

  const handleLogout = () => {
    setShowLogoutModal(true);
  };

  const menuItems = [
    {
      icon: theme === 'dark' ? ('moon-outline' as const) : ('sunny-outline' as const),
      label: `Dark Appearance`,
      onPress: toggleTheme,
      rightElement: (
        <Switch
          value={theme === 'dark'}
          onValueChange={toggleTheme}
          trackColor={{ false: '#767577', true: colors.primary }}
          thumbColor="#f4f3f4"
          ios_backgroundColor="#3e3e3e"
        />
      )
    },
    {
      icon: user?.gender === 'boy' ? ('man-outline' as const) : ('woman-outline' as const),
      label: `Identity: ${user?.gender === 'boy' ? 'Boy' : 'Girl'}`,
      onPress: handleGenderToggle,
      rightElement: (
        <GenderToggle
          gender={user?.gender || 'boy'}
          onToggle={handleGenderToggle}
        />
      )
    },

    {
      icon: 'notifications-outline' as const,
      label: 'Notifications',
      onPress: () => toggleNotifications(!isPermissionGranted),
      rightElement: (
        <Switch
          value={isPermissionGranted}
          onValueChange={(val) => toggleNotifications(val)}
          trackColor={{ false: '#767577', true: colors.primary }}
          thumbColor="#f4f3f4"
          ios_backgroundColor="#3e3e3e"
        />
      )
    },

    { icon: 'shield-checkmark-outline' as const, label: 'Privacy and Security', onPress: () => navigation.navigate('Privacy' as any) },

    { icon: 'mail-outline' as const, label: 'Contact Developer', onPress: () => navigation.navigate('ContactDev' as any) },

  ];

  return (
    <View
      className="flex-1"
      style={{ backgroundColor: colors.background }}
    >
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        <ProfileHeader user={user} />
        <View className="px-2">
          <MenuList items={menuItems} onLogout={handleLogout} />
        </View>
        <AboutCard />
      </ScrollView>

      <EliteModal
        visible={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        onConfirm={() => logout()}
        title="Sign Out"
        message="Are you sure you want to end your Elite session? You will need to log in again to access your academic archives."
        confirmText="Log Out Now"
        type="destructive"
      />
    </View>
  );
}
