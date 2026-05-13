import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

const OfficialCircularsHeader: React.FC = () => {
  const { colors } = useTheme();

  return (
    <View className="mb-8">
      <View className="flex-row items-center justify-between">
        <Text 
          className="text-[10px] font-black uppercase tracking-[4px] opacity-40" 
          style={{ color: colors.textMuted }}
        >
          Official Circulars
        </Text>
        <View 
          className="h-[1px] flex-1 ml-4 opacity-10" 
          style={{ backgroundColor: colors.textMuted }} 
        />
      </View>
    </View>
  );
};

export default OfficialCircularsHeader;
