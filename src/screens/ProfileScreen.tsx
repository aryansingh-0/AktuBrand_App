import { NavigationProp, useFocusEffect } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import { ScrollView, Share, Switch, View } from 'react-native';
import AboutCard from '../components/profile/AboutCard';
import GenderToggle from '../components/profile/GenderToggle';
import MenuList from '../components/profile/MenuList';
import ProfileHeader from '../components/profile/ProfileHeader';
import BackgroundGlows from '../components/ui/BackgroundGlows';
import CaptchaModal from '../components/ui/CaptchaModal';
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
  const [verifyingNotifications, setVerifyingNotifications] = useState(false);
  const SITE_KEY = '0x4AAAAAADK_DobzBb3LLGH6';

  const handleGenderToggle = async () => {
    const newGender = user?.gender === 'boy' ? 'girl' : 'boy';
    await updateUser({ gender: newGender });
  };

  const handleToggleNotifications = (val: boolean) => {
    if (val) {
      // Enabling notifications — show captcha first
      setVerifyingNotifications(true);
    } else {
      // Disabling — just do it
      toggleNotifications(false);
    }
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
      icon: user?.gender === 'girl' ? ('woman-outline' as const) : ('man-outline' as const),
      label: `Identity: ${user?.gender === 'girl' ? 'Girl' : 'Boy'}`,
      onPress: handleGenderToggle,
      rightElement: (
        <GenderToggle
          gender={user?.gender === 'girl' ? 'girl' : 'boy'}
          onToggle={handleGenderToggle}
        />
      )
    },

    {
      icon: 'notifications-outline' as const,
      label: 'AKTU Circular Updates',
      onPress: () => handleToggleNotifications(!isPermissionGranted),
      rightElement: (
        <Switch
          value={isPermissionGranted}
          onValueChange={handleToggleNotifications}
          trackColor={{ false: '#767577', true: colors.primary }}
          thumbColor="#f4f3f4"
          ios_backgroundColor="#3e3e3e"
        />
      )
    },

    { icon: 'shield-checkmark-outline' as const, label: 'Privacy and Security', onPress: () => navigation.navigate('Privacy' as any) },

    { icon: 'mail-outline' as const, label: 'Contact Developer', onPress: () => navigation.navigate('ContactDev' as any) },

    {
      icon: 'share-outline' as const,
      label: 'Share AKTU Brand',
      onPress: () => {
        Share.share({
          title: 'AKTU Brand',
          message: 'Check out AKTU Brand - The ultimate app for AKTU results, circulars, and PYQs!\n\nDownload now:\nhttps://play.google.com/store/apps/details?id=com.aktubrand',
        });
      }
    },

  ];

  return (
    <View
      className="flex-1"
      style={{ backgroundColor: colors.background }}
    >
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
        {/* ✨ Global Background Light Effects */}
        <BackgroundGlows />
        <ProfileHeader user={user} />
        <View className="px-2">
          <MenuList items={menuItems} onLogout={handleLogout} />
        </View>
        <AboutCard />
      </ScrollView>

      <CaptchaModal
        visible={verifyingNotifications}
        siteKey={SITE_KEY}
        onVerify={async (token) => {
          setVerifyingNotifications(false);
          await toggleNotifications(true, token);
        }}
        onError={() => setVerifyingNotifications(false)}
        title="Security Check"
        subtitle="Verifying your device for secure push notifications..."
      />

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
