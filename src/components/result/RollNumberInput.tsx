import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

interface RollNumberInputProps {
  rollNo: string;
  onChange: (text: string) => void;
  onSubmit: () => void;
  onClear: () => void;
  onFocus: () => void;
  selection: { start: number; end: number };
  onSelectionChange: (selection: { start: number; end: number }) => void;
}

export default function RollNumberInput({ 
  rollNo, 
  onChange, 
  onSubmit, 
  onClear, 
  onFocus,
  selection,
  onSelectionChange
}: RollNumberInputProps) {
  const { colors } = useTheme();
  const [isFocused, setIsFocused] = React.useState(false);

  return (
    <>
      <View 
        className="w-full h-[64px] flex-row items-center border rounded-2xl px-5 mb-1"
        style={{ 
          backgroundColor: colors.surface, 
          borderColor: isFocused ? colors.primary : colors.border,
          borderWidth: isFocused ? 2 : 1,
          elevation: isFocused ? 10 : 2,
          shadowColor: isFocused ? colors.primary : '#000',
          shadowOffset: { width: 0, height: isFocused ? 4 : 2 },
          shadowOpacity: isFocused ? 0.3 : 0.1,
          shadowRadius: isFocused ? 8 : 4,
        }}
      >
        <View 
          style={{ backgroundColor: isFocused ? `${colors.primary}15` : `${colors.textMuted}10` }}
          className="w-10 h-10 rounded-xl items-center justify-center mr-4"
        >
          <Ionicons name="keypad" size={20} color={isFocused ? colors.primary : colors.textMuted} />
        </View>
        <TextInput
          className="flex-1 text-lg font-black tracking-[4px] h-full"
          style={{ color: colors.text }}
          placeholder="ROLL NUMBER"
          placeholderTextColor={colors.textMuted + '60'}
          value={rollNo}
          showSoftInputOnFocus={false}
          onFocus={() => { setIsFocused(true); onFocus(); }}
          onBlur={() => setIsFocused(false)}
          onChangeText={(text) => onChange(text.replace(/[^0-9]/g, ''))}
          selection={selection}
          onSelectionChange={(e) => onSelectionChange(e.nativeEvent.selection)}
          keyboardType="numeric"
          maxLength={14}
          onSubmitEditing={onSubmit}
          returnKeyType="done"
        />
        {rollNo.length > 0 && (
          <TouchableOpacity onPress={onClear} className="p-2">
            <Ionicons name="close-circle" size={22} color={colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>
      <View className="flex-row justify-between px-1 mb-8">
        <Text className="text-[9px] font-bold tracking-[2px]" style={{ color: colors.textMuted }}>MIN 5 DIGITS</Text>
        <Text style={{ color: `${colors.primary}99` }} className="text-[9px] font-bold tracking-[2px]">{rollNo.length}/14</Text>
      </View>
    </>
  );
}
