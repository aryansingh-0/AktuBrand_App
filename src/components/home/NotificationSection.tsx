import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { AppNotification, useNotifications } from '../../context/NotificationContext';
import { useTheme } from '../../context/ThemeContext';

export default function NotificationSection() {
  const { colors, theme } = useTheme();
  const { notifications, markAsRead, removeNotification } = useNotifications();
  const navigation = useNavigation<any>();

  const unreadNotifications = notifications.filter(n => !n.read);

  if (unreadNotifications.length === 0) return null;

  const handlePress = async (item: AppNotification) => {
    // 📋 Tapping an update on the Home screen always takes you to the full list to read it properly.
    // This allows the user to click the "Open Link" button if they want.
    navigation.navigate('Notifications');
  };

  const handleRemove = async (id: string) => {
    await removeNotification(id);
  };

  return (
    <View className="mt-8 px-6">
      <View className="px-6 mb-4 flex-row items-center justify-between">
            <Text className="text-[10px] font-black uppercase tracking-[4px] opacity-40" style={{ color: colors.textMuted }}>
              Recent Updates
            </Text>
            <View className="h-[1px] flex-1 ml-4 opacity-10" style={{ backgroundColor: colors.textMuted }} />
          </View>
      <View className="flex-row items-center justify-between mb-4">
        <View className="flex-row items-center">
          <Text style={{ color: colors.text }} className="text-lg font-black tracking-widest uppercase">Latest Updates</Text>
          <View style={{ backgroundColor: colors.primary }} className="ml-3 px-2 py-0.5 rounded-full">
            <Text className="text-white text-[8px] font-black">{unreadNotifications.length}</Text>
          </View>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('Notifications')}>
          <Text style={{ color: colors.primary }} className="text-[10px] font-black uppercase tracking-widest">View History</Text>
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
        {unreadNotifications.slice(0, 5).map((item, index) => (
          <Animated.View
            key={item.id}
            entering={FadeInRight.delay(index * 100).duration(500)}
          >
            <TouchableOpacity
              onPress={() => handlePress(item)}
              activeOpacity={0.7}
              style={{
                backgroundColor: colors.surface, 
                borderWidth: 2,
                borderColor: colors.primary,
                elevation: 6,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.15,
                shadowRadius: 8,
              }}
              className="mr-4 w-72 p-5 my-2 rounded-[32px]"
            >
              <View className="flex-row items-center mb-2 ">
                <View
                  style={{ backgroundColor: colors.primary }}
                  className="h-8 w-8 rounded-full items-center justify-center"
                >
                  <Ionicons
                    name={item.data?.url ? "document-text" : "notifications"}
                    size={16}
                    color={'#ffffff'}
                  />
                </View>
                <View className="ml-3 flex-1">
                  <View className="flex-row items-center">
                    <Text style={{ color: colors.text }} className="text-xs font-bold leading-tight flex-1" numberOfLines={1}>
                      {item.title}
                    </Text>
                    <View style={{ backgroundColor: colors.primary }} className="px-1.5 py-0.5 rounded-full ml-2">
                      <Text className="text-white text-[7px] font-black uppercase">NEW</Text>
                    </View>
                  </View>
                  <Text style={{ color: colors.textMuted }} className="text-[8px] font-black uppercase tracking-widest mt-0.5">
                    {new Date(item.receivedAt).toLocaleDateString()}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => handleRemove(item.id)}
                  className="p-1"
                >
                  <Ionicons name="close-circle-outline" size={18} color={colors.textMuted} />
                </TouchableOpacity>
              </View>

              <Text style={{ color: colors.textMuted }} className="text-[11px] leading-4" numberOfLines={2}>
                {item.body}
              </Text>
            </TouchableOpacity>
          </Animated.View>
        ))}

        {unreadNotifications.length > 5 && (
          <Animated.View entering={FadeInRight.delay(300).duration(500)} className="justify-center">
            <TouchableOpacity
              onPress={() => navigation.navigate('Notifications')}
              style={{ backgroundColor: colors.surfaceLight, borderColor: colors.border }}
              className="w-32 py-8 items-center justify-center border rounded-3xl mr-6"
            >
              <View style={{ backgroundColor: `${colors.primary}20` }} className="h-10 w-10 rounded-full items-center justify-center mb-2">
                <Ionicons name="arrow-forward" size={20} color={colors.primary} />
              </View>
              <Text style={{ color: colors.text }} className="text-[10px] font-black uppercase tracking-widest">View All</Text>
              <Text style={{ color: colors.textMuted }} className="text-[8px] mt-1">+{unreadNotifications.length - 5} More</Text>
            </TouchableOpacity>
          </Animated.View>
        )}
      </ScrollView>
    </View>
  );
}
