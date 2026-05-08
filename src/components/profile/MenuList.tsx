import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Text, TouchableOpacity, View } from 'react-native';

interface MenuItem {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  color?: string;
  rightElement?: React.ReactNode;
}

interface MenuListProps {
  items: MenuItem[];
  onLogout: () => void;
}

import { useTheme } from '../../context/ThemeContext';

export default function MenuList({ items, onLogout }: MenuListProps) {
  const { colors, theme } = useTheme();

  // Group items into sections
  const sections = [
    {
      title: 'APPEARANCE & IDENTITY',
      items: items.slice(0, 2)
    },
    {
      title: 'PREFERENCES & SECURITY',
      items: items.slice(2)
    }
  ];

  return (
    <View className="px-6 mt-8">
      {sections.map((section, sIndex) => (
        <View key={sIndex} className="mb-8">
          <Text 
            style={{ color: colors.textMuted }} 
            className="text-[10px] font-black tracking-[3px] mb-4 ml-2 uppercase"
          >
            {section.title}
          </Text>
          
          <View 
            style={{ 
              backgroundColor: colors.surface, 
              borderColor: colors.border,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.1,
              shadowRadius: 12,
              elevation: 4,
            }}
            className="rounded-[32px] border overflow-hidden"
          >
            {section.items.map((item, iIndex) => (
              <TouchableOpacity
                key={iIndex}
                onPress={item.onPress}
                activeOpacity={0.7}
                className={`flex-row items-center p-5 ${iIndex < section.items.length - 1 ? 'border-b' : ''}`}
                style={{ borderBottomColor: colors.border + '40' }}
              >
                <View 
                  style={{ backgroundColor: `${colors.primary}15` }}
                  className="w-10 h-10 rounded-xl justify-center items-center"
                >
                  <Ionicons name={item.icon} size={20} color={item.color || colors.primary} />
                </View>
                <Text style={{ color: colors.text }} className="flex-1 ml-4 font-bold text-[14px]">
                  {item.label}
                </Text>
                {item.rightElement || <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ))}

      {/* Logout Card */}
      <View className="mb-10">
        <Text 
          style={{ color: colors.error }} 
          className="text-[10px] font-black tracking-[3px] mb-4 ml-2 uppercase"
        >
          DANGER ZONE
        </Text>
        <TouchableOpacity
          onPress={onLogout}
          style={{ 
            backgroundColor: colors.surface, 
            borderColor: colors.error + '30',
            shadowColor: colors.error,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.05,
            shadowRadius: 12,
            elevation: 2,
          }}
          className="flex-row items-center p-5 rounded-[32px] border"
        >
          <View 
            style={{ backgroundColor: `${colors.error}15` }}
            className="w-10 h-10 rounded-xl justify-center items-center"
          >
            <Ionicons name="log-out-outline" size={20} color={colors.error} />
          </View>
          <View className="flex-1 ml-4">
            <Text style={{ color: colors.error }} className="font-bold text-[14px]">
              Sign Out
            </Text>
            <Text style={{ color: colors.textMuted }} className="text-[10px] font-medium mt-0.5">
              Securely end your current session
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={colors.error + '80'} />
        </TouchableOpacity>
      </View>
    </View>
  );
}
