import React from 'react';
import { View, Text } from 'react-native';
import Card from './Card';
import Button from './Button';

interface ResourceCardProps {
  subject: string;
  type: string;
  onView: () => void;
}

import { useTheme } from '../../context/ThemeContext';

export default function ResourceCard({ subject, type, onView }: ResourceCardProps) {
  const { colors } = useTheme();

  return (
    <Card 
      className="mb-4 flex-row justify-between items-center border"
      style={{ backgroundColor: colors.surface, borderColor: colors.border }}
    >
      <View className="flex-1 mr-4">
        <Text 
          className="text-lg font-bold" 
          numberOfLines={1}
          style={{ color: colors.text }}
        >
          {subject}
        </Text>
        <View 
          className="self-start px-2 py-1 rounded mt-2 border"
          style={{ backgroundColor: `${colors.primary}15`, borderColor: `${colors.primary}20` }}
        >
          <Text 
            className="text-[10px] font-black uppercase tracking-wider"
            style={{ color: colors.primary }}
          >
            {type}
          </Text>
        </View>
      </View>
      <Button 
        title="View" 
        onPress={onView} 
        className="px-6 py-2 rounded-full"
        textClassName="text-xs font-black uppercase tracking-widest"
      />
    </Card>
  );
}
