import React from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface PDFSubHeaderProps {
  localUri: string | null;
  downloading: boolean;
  onAction: () => void;
}

import { useTheme } from '../../context/ThemeContext';

export default function PDFSubHeader({ localUri, downloading, onAction }: PDFSubHeaderProps) {
  const { colors } = useTheme();

  return (
    <View 
      style={{ backgroundColor: colors.background, borderBottomColor: colors.border }}
      className="px-6 pb-4 pt-2 flex-row items-center justify-between border-b"
    >
      <View className="flex-row items-center">
        <View 
          style={{ backgroundColor: localUri ? '#22c55e' : colors.primary }}
          className="w-2 h-2 rounded-full mr-2" 
        />
        <Text style={{ color: colors.textMuted }} className="text-[10px] font-black tracking-[1.5px] uppercase">
          {localUri ? 'Verified Offline' : 'Fetching Cloud Preview'}
        </Text>
      </View>

      {!localUri ? (
        <TouchableOpacity 
          onPress={onAction}
          disabled={downloading}
          style={{ backgroundColor: `${colors.primary}15`, borderColor: `${colors.primary}30` }}
          className="flex-row items-center px-4 py-2 rounded-full border"
        >
          {downloading ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <>
              <Ionicons name="cloud-download-outline" size={16} color={colors.primary} />
              <Text style={{ color: colors.primary }} className="text-[10px] font-black ml-2 uppercase">Download</Text>
            </>
          )}
        </TouchableOpacity>
      ) : (
        <TouchableOpacity 
          onPress={onAction} 
          style={{ backgroundColor: colors.surfaceLight, borderColor: colors.border }}
          className="flex-row items-center px-4 py-2 rounded-full border"
        >
          <Ionicons name="open-outline" size={16} color={colors.text} />
          <Text style={{ color: colors.text }} className="text-[10px] font-black ml-2 uppercase">Open Locally</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
