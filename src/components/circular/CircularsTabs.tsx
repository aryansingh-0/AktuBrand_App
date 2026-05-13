import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

interface CircularsTabsProps {
  activeTab: 'all' | 'saved';
  setActiveTab: (tab: 'all' | 'saved') => void;
  savedCount: number;
}

const CircularsTabs: React.FC<CircularsTabsProps> = ({ activeTab, setActiveTab, savedCount }) => {
  const { colors, theme } = useTheme();

  return (
    <View className="my-2">
      <View
        className="flex-row items-center p-1 rounded-[28px] border"
        style={{ 
          backgroundColor: 'transparent',
          borderColor: theme === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' 
        }}
      >
        <TouchableOpacity
          onPress={() => setActiveTab('all')}
          className="flex-1 py-3.5 items-center justify-center rounded-[22px]"
          style={{ backgroundColor: activeTab === 'all' ? colors.primary : 'transparent' }}
        >
          <Text
            className="text-[10px] font-black uppercase tracking-[2px]"
            style={{ color: activeTab === 'all' ? '#ffffff' : colors.textMuted }}
          >
            Latest
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setActiveTab('saved')}
          className="flex-1 py-3.5 items-center justify-center rounded-[22px] flex-row"
          style={{ backgroundColor: activeTab === 'saved' ? colors.primary : 'transparent' }}
        >
          <Text
            className="text-[10px] font-black uppercase tracking-[2px]"
            style={{ color: activeTab === 'saved' ? '#ffffff' : colors.textMuted }}
          >
            Saved
          </Text>
          {savedCount > 0 && (
            <View
              style={{ backgroundColor: activeTab === 'saved' ? 'rgba(255,255,255,0.2)' : `${colors.primary}20` }}
              className="ml-2 px-2 py-0.5 rounded-full"
            >
              <Text
                className="text-[9px] font-black"
                style={{ color: activeTab === 'saved' ? '#ffffff' : colors.primary }}
              >
                {savedCount}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default CircularsTabs;
