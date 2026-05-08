import React, { useEffect } from 'react';
import { View, Animated, ViewStyle } from 'react-native';

import { useTheme } from '../../context/ThemeContext';

interface SkeletonProps {
  width?: number | string;
  height?: number | string;
  style?: ViewStyle;
  borderRadius?: number;
}

export default function Skeleton({ width, height, style, borderRadius = 8 }: SkeletonProps) {
  const { colors, theme } = useTheme();
  const animatedValue = new Animated.Value(0);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, { toValue: 1, duration: 1000, useNativeDriver: true }),
        Animated.timing(animatedValue, { toValue: 0, duration: 1000, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const opacity = animatedValue.interpolate({ 
    inputRange: [0, 1], 
    outputRange: theme === 'dark' ? [0.12, 0.24] : [0.05, 0.12] 
  });

  return (
    <Animated.View
      style={[{ width: width as any, height: height as any, backgroundColor: colors.primary, borderRadius, opacity }, style]}
    />
  );
}

export const ResultSkeleton = () => {
    const { colors } = useTheme();
    return (
        <View style={{ flex: 1, padding: 24, backgroundColor: colors.background }}>
            {/* 🏫 Header Skeleton */}
            <View style={{ alignItems: 'center', marginBottom: 32 }}>
                <Skeleton width="70%" height={28} borderRadius={14} style={{ marginBottom: 12 }} />
                <Skeleton width="50%" height={16} borderRadius={8} />
            </View>

            {/* 👤 Student Details Skeleton */}
            <View style={{ 
                padding: 20, 
                borderRadius: 24, 
                backgroundColor: colors.surface, 
                marginBottom: 24,
                borderWidth: 1,
                borderColor: colors.border
            }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 }}>
                    <View style={{ flex: 1 }}>
                        <Skeleton width="40%" height={10} borderRadius={5} style={{ marginBottom: 8 }} />
                        <Skeleton width="80%" height={16} borderRadius={8} />
                    </View>
                    <View style={{ flex: 1, alignItems: 'flex-end' }}>
                        <Skeleton width="40%" height={10} borderRadius={5} style={{ marginBottom: 8 }} />
                        <Skeleton width="60%" height={16} borderRadius={8} />
                    </View>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <View style={{ flex: 1 }}>
                        <Skeleton width="30%" height={10} borderRadius={5} style={{ marginBottom: 8 }} />
                        <Skeleton width="70%" height={16} borderRadius={8} />
                    </View>
                    <View style={{ flex: 1, alignItems: 'flex-end' }}>
                        <Skeleton width="30%" height={10} borderRadius={5} style={{ marginBottom: 8 }} />
                        <Skeleton width="50%" height={16} borderRadius={8} />
                    </View>
                </View>
            </View>

            {/* 📊 Subjects Table Skeleton */}
            <View style={{ marginBottom: 24 }}>
                <View style={{ flexDirection: 'row', paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: colors.border }}>
                    <Skeleton width="60%" height={12} borderRadius={6} />
                    <View style={{ flex: 1 }} />
                    <Skeleton width="15%" height={12} borderRadius={6} />
                </View>
                {[1, 2, 3, 4, 5, 6].map(i => (
                    <View key={i} style={{ flexDirection: 'row', paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: colors.border + '40' }}>
                        <View style={{ flex: 1 }}>
                            <Skeleton width="85%" height={14} borderRadius={7} style={{ marginBottom: 6 }} />
                            <Skeleton width="30%" height={10} borderRadius={5} />
                        </View>
                        <Skeleton width={32} height={24} borderRadius={8} />
                    </View>
                ))}
            </View>

            {/* 🏆 Result Summary Skeleton */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
                <Skeleton width="45%" height={60} borderRadius={20} />
                <Skeleton width="45%" height={60} borderRadius={20} />
            </View>
        </View>
    );
};

export const PYQSkeleton = () => {
    const { colors } = useTheme();
    return (
        <View style={{ flex: 1 }}>
            {[1, 2, 3, 4, 5, 6].map(i => (
            <View key={i} style={{ flexDirection: 'row', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: colors.border }}>
                <Skeleton width={48} height={48} borderRadius={12} style={{ marginRight: 16 }} />
                <View style={{ flex: 1 }}>
                <Skeleton width="70%" height={12} borderRadius={6} style={{ marginBottom: 8 }} />
                <Skeleton width="40%" height={10} borderRadius={5} />
                </View>
            </View>
            ))}
        </View>
    );
};

export const CircularSkeleton = ({ showHero = true }: { showHero?: boolean }) => {
    const { colors } = useTheme();
    return (
        <View style={{ flex: 1, paddingHorizontal: showHero ? 24 : 0, backgroundColor: 'transparent' }}>
            {showHero && (
                <View style={{ marginBottom: 32, marginTop: 20 }}>
                    <Skeleton width="40%" height={24} borderRadius={12} style={{ marginBottom: 12 }} />
                    <Skeleton width="100%" height={120} borderRadius={28} />
                </View>
            )}
            {[1, 2, 3, 4, 5].map(i => (
                <View key={i} style={{ 
                    flexDirection: 'row', 
                    alignItems: 'center', 
                    padding: 20, 
                    marginBottom: 16,
                    borderRadius: 24,
                    backgroundColor: colors.surface,
                    borderWidth: 1,
                    borderColor: colors.border
                }}>
                    <Skeleton width={48} height={48} borderRadius={16} style={{ marginRight: 16 }} />
                    <View style={{ flex: 1 }}>
                        <Skeleton width="80%" height={14} borderRadius={7} style={{ marginBottom: 8 }} />
                        <Skeleton width="40%" height={10} borderRadius={5} />
                    </View>
                </View>
            ))}
        </View>
    );
};
