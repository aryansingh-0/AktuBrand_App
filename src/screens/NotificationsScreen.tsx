import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { Dimensions, Linking, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import EliteModal from '../components/ui/EliteModal';
import { useHeader } from '../context/HeaderContext';
import { AppNotification, useNotifications } from '../context/NotificationContext';
import { useTheme } from '../context/ThemeContext';
import { showInterstitialAd } from '../services/ads';
import BackgroundGlows from '../components/ui/BackgroundGlows';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function NotificationsScreen() {
  const { notifications, markAsRead, removeNotification, clearNotifications, markAllAsRead } = useNotifications();
  const navigation = useNavigation<any>();
  const { setHeaderConfig } = useHeader();
  const { colors } = useTheme();
  const [showClearModal, setShowClearModal] = useState(false);
  const [alertConfig, setAlertConfig] = useState({ visible: false, title: '', message: '', type: 'info' as any });

  useFocusEffect(useCallback(() => {
    setHeaderConfig({ title: 'NOTIFICATIONS', showBack: true, isResultView: false });
  }, []));

  const handlePress = async (item: AppNotification) => {
    await markAsRead(item.id);

    const navigateToTarget = () => {
      const url = item.data?.url || item.data?.pdfUrl;
      if (url) {
        try {
          Linking.openURL(url);
        } catch (error) {
          setAlertConfig({
            visible: true,
            title: 'Link Error',
            message: 'We encountered an issue while trying to open this link. Please ensure you have a browser installed.',
            type: 'error'
          });
        }
      }
    };

    showInterstitialAd(navigateToTarget);
  };

  const getNotificationIcon = (item: AppNotification) => {
    if (item.data?.type === 'result') return 'trophy';
    if (item.data?.type === 'alert') return 'alert-circle';
    if (item.data?.type === 'news') return 'megaphone';
    return 'notifications';
  };

  if (notifications.length === 0) {
    return (
      <View className="flex-1 items-center justify-center p-8" style={{ backgroundColor: colors.background }}>
        <View className="h-20 w-20 rounded-full items-center justify-center mb-6" style={{ backgroundColor: colors.surfaceLight }}>
          <Ionicons name="notifications-off-outline" size={40} color={colors.textMuted} />
        </View>
        <Text className="text-lg font-black tracking-widest uppercase mb-2" style={{ color: colors.text }}>Clear Sky</Text>
        <Text className="text-center text-xs font-medium leading-5" style={{ color: colors.textMuted }}>
          You don't have any updates right now. Check back later for new documents and news.
        </Text>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          className="mt-8 px-8 py-3 rounded-full"
          style={{ backgroundColor: colors.primary }}
        >
          <Text className="text-white font-black text-xs tracking-widest uppercase">Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View className="flex-1" style={{ backgroundColor: colors.background }}>
      <View className="px-6 py-4 flex-row items-center justify-between border-b" style={{ borderBottomColor: colors.border }}>
        <View className="flex-1 mr-4">
          <Text className="text-[10px] font-black uppercase tracking-widest mb-1" style={{ color: colors.textMuted }}>
            {notifications.length} Total Updates
          </Text>
          <Text className="text-[7px] font-bold uppercase tracking-widest text-red-500">
            ⚠️ Note: Deleted notifications are lost forever.
          </Text>
        </View>
        <TouchableOpacity onPress={() => setShowClearModal(true)}>
          <Text style={{ color: colors.primary }} className="text-[10px] font-black uppercase tracking-widest">Clear All</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ padding: 24, paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* ✨ Global Background Light Effects */}
        <BackgroundGlows />
        {notifications.map((item, index) => (
          <Animated.View
            key={item.id}
            entering={FadeInDown.delay(index * 50).duration(400)}
            className="mb-4 "
          >
            <TouchableOpacity
              onPress={() => handlePress(item)}
              activeOpacity={0.7}
              className="p-5 rounded-3xl border"
              style={{
                backgroundColor: item.read ? colors.surface : `${colors.primary}10`,
                borderColor: item.read ? colors.border : `${colors.primary}40`,
                elevation: 2,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 4,
              }}
            >
              <View className="flex-row items-center mb-3">
                <View
                  className="h-10 w-10 rounded-full items-center justify-center"
                  style={{ backgroundColor: item.read ? colors.surface : colors.primary }}
                >
                  <Ionicons
                    name={getNotificationIcon(item)}
                    size={20}
                    color={item.read ? colors.text : "#ffffff"}
                  />
                </View>
                <View className="ml-4 flex-1">
                  <Text className="text-sm font-bold leading-tight mb-1" style={{ color: colors.text }}>
                    {item.title}
                  </Text>
                  <Text className="text-[9px] font-black uppercase tracking-widest" style={{ color: colors.textMuted }}>
                    {new Date(item.receivedAt).toLocaleString()}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => removeNotification(item.id)} className="p-2">
                  <Ionicons name="trash-outline" size={18} color="#ef4444" />
                </TouchableOpacity>
              </View>

              <Text className="text-xs leading-5 mb-4" style={{ color: colors.textMuted }}>
                {item.body}
              </Text>

              {item.data?.url && (
                <View
                  className="flex-row items-center justify-center py-3 rounded-2xl border"
                  style={{ backgroundColor: colors.surfaceLight, borderColor: colors.border }}
                >
                  <Ionicons name="link-outline" size={14} color={colors.primary} style={{ marginRight: 8 }} />
                  <Text style={{ color: colors.primary }} className="text-[10px] font-black uppercase tracking-widest">{item.data?.title || 'Open Link'}</Text>
                </View>
              )}
            </TouchableOpacity>
          </Animated.View>
        ))}
      </ScrollView>

      {notifications.some(n => !n.read) && (
        <View className="absolute bottom-20 left-0 right-0 items-center px-10">
          <TouchableOpacity
            onPress={markAllAsRead}
            className="w-full py-4 rounded-full shadow-lg"
            style={{ backgroundColor: colors.primary, shadowColor: colors.primary }}
          >
            <Text className="text-white text-center font-black text-xs tracking-widest uppercase">Mark all as read</Text>
          </TouchableOpacity>
        </View>
      )}

      <EliteModal
        visible={showClearModal}
        onClose={() => setShowClearModal(false)}
        onConfirm={() => {
          clearNotifications();
          setShowClearModal(false);
        }}
        title="Delete Everything?"
        message="You are about to permanently delete your entire notification and bookmark history. This action cannot be undone."
        confirmText="Yes, Delete Forever"
        type="destructive"
      />

      <EliteModal
        visible={alertConfig.visible}
        onClose={() => setAlertConfig({ ...alertConfig, visible: false })}
        title={alertConfig.title}
        message={alertConfig.message}
        type={alertConfig.type}
      />
    </View>
  );
}
