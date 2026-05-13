import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Dimensions, Image, Text, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../../context/AuthContext';

const BOY_IMG = require('../../../assets/customImage/profile_boy.webp');
const GIRL_IMG = require('../../../assets/customImage/profile_girl.webp');

interface ProfileHeaderProps {
  user: {
    name?: string;
    email?: string;
    credits?: number;
    resultCount?: number;
    gender?: 'boy' | 'girl';
  } | null;
}

import { useTheme } from '../../context/ThemeContext';

export default function ProfileHeader({ user }: ProfileHeaderProps) {
  const { colors, theme } = useTheme();
  const { updateUser } = useAuth();
  const ImageHeight = Dimensions.get('window').height * 0.4;


  const toggleGender = async () => {
    const newGender = user?.gender === 'boy' ? 'girl' : 'boy';
    await updateUser({ gender: newGender });
  };

  const isDark = theme === 'dark';

  return (
    <View className="pt-12 pb-12 px-8 items-center">
      {/* HERO AVATAR SECTION */}
      <TouchableOpacity
        onPress={toggleGender}
        activeOpacity={0.9}
        className="w-full mb-8 relative items-center justify-center"
        style={{ height: ImageHeight }}
      >
        <View
          className="w-full h-full rounded-[40px] overflow-hidden border"
          style={{ backgroundColor: colors.surface, borderColor: colors.border }}
        >
          <Image
            source={user?.gender === 'girl' ? GIRL_IMG : BOY_IMG}
            style={{ width: '100%', height: '100%' }}
            resizeMode="cover"
          />

          {/* Transparent Fade from Bottom */}
          <LinearGradient
            colors={isDark ? ['#100c0880', 'transparent'] : ['#ffffff80', 'transparent']}
            style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '60%' }}
            start={{ x: 0, y: 1 }}
            end={{ x: 0, y: 0.4 }}
          />
        </View>

        {/* Sync Badge */}
        <View
          className="absolute bottom-4 right-4 w-12 h-12 rounded-2xl border-4 justify-center items-center shadow-2xl"
          style={{
            zIndex: 10,
            backgroundColor: colors.primary,
            borderColor: isDark ? '#100c08' : '#ffffff',
            shadowColor: colors.primary
          }}
        >
          <Ionicons name="sync" size={20} color="white" />
        </View>
      </TouchableOpacity>

      <Text className="text-2xl font-black tracking-[1px]" style={{ color: colors.text }}>
        {user?.name?.toUpperCase() || 'STUDENT'}
      </Text>
      <Text className="text-sm mt-1" style={{ color: colors.textMuted }}>{user?.email}</Text>

      {/* Stats Card */}
      <View 
        style={{ 
          backgroundColor: colors.surface, 
          borderColor: colors.border,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 10 },
          shadowOpacity: 0.1,
          shadowRadius: 20,
          elevation: 5,
        }}
        className="mt-10 w-full rounded-[32px] border p-8 flex-row items-center justify-around"
      >
        <View className="items-center">
          <Text className="text-3xl font-black" style={{ color: colors.primary }}>{user?.resultCount || 0}</Text>
          <Text className="text-[10px] font-black tracking-[2px] mt-2 uppercase" style={{ color: colors.textMuted }}>Synced Records</Text>
        </View>
        
        <View style={{ width: 1, height: 40, backgroundColor: colors.border }} />

        <View className="items-center">
          <Text className="text-3xl font-black" style={{ color: colors.primary }}>{user?.gender === 'girl' ? 'G' : 'B'}</Text>
          <Text className="text-[10px] font-black tracking-[2px] mt-2 uppercase" style={{ color: colors.textMuted }}>Persona</Text>
        </View>
      </View>
    </View>
  );
}
