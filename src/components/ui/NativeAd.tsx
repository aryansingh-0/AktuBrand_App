import React from 'react';
import { View } from 'react-native';

export const HasNativeAd = false;

export default function NativeAd() {
  if (!HasNativeAd) return null;
  // 🛡️ NATIVE AD PLACEHOLDER: Reserves space for large native ads to prevent layout shifting
  return (
    <View style={{ height: 300, width: '100%' }} />
  );
}
