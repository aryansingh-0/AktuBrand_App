import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';

interface CircularsEmptyStateProps {
  activeTab: 'all' | 'saved';
}

const CircularsEmptyState: React.FC<CircularsEmptyStateProps> = ({ activeTab }) => {
  const { colors } = useTheme();

  return (
    <View className="flex-1 items-center justify-center p-8 mt-10">
      <View 
        className="h-20 w-20 rounded-full items-center justify-center mb-6" 
        style={{ backgroundColor: colors.surfaceLight }}
      >
        <Ionicons 
          name={activeTab === 'all' ? "document-text-outline" : "bookmark-outline"} 
          size={40} 
          color={colors.textMuted} 
        />
      </View>
      <Text className="text-lg font-black tracking-widest uppercase mb-2" style={{ color: colors.text }}>
        {activeTab === 'all' ? 'No Circulars' : 'No Bookmarks'}
      </Text>
      <Text className="text-center text-xs font-medium leading-5" style={{ color: colors.textMuted }}>
        {activeTab === 'all'
          ? "We couldn't find any recent circulars. Please pull down to refresh."
          : "You haven't saved any circulars yet. Tap the 'Save' button on any update to keep it here."}
      </Text>
    </View>
  );
};

export default CircularsEmptyState;
