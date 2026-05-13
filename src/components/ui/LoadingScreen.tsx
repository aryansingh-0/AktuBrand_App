import React, { useEffect } from 'react';
import { View, Text, Dimensions, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { BlurView } from 'expo-blur';
import Animated, { 
    useSharedValue, 
    useAnimatedStyle, 
    withRepeat, 
    withSequence, 
    withTiming, 
    Easing,
    runOnJS,
    interpolate,
    Extrapolation
} from 'react-native-reanimated';

import { useTheme } from '../../context/ThemeContext';

const { width, height } = Dimensions.get('window');

// 🚀 High-Performance Odometer Digit Component
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const DIGIT_HEIGHT = 20;

const AnimatedDigit = ({ value, color }: { value: number, color: string }) => {
    const translateY = useSharedValue(0);

    useEffect(() => {
        translateY.value = withTiming(-value * DIGIT_HEIGHT, { 
            duration: 600, 
            easing: Easing.out(Easing.back(1.5)) 
        });
    }, [value]);

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: translateY.value }]
    }));

    return (
        <View style={{ height: DIGIT_HEIGHT, overflow: 'hidden', width: 12 }}>
            <Animated.View style={animatedStyle}>
                {DIGITS.map((d) => (
                    <Text key={d} style={{ 
                        height: DIGIT_HEIGHT, 
                        color, 
                        fontSize: 14, 
                        fontWeight: '900', 
                        textAlign: 'center',
                        lineHeight: DIGIT_HEIGHT 
                    }}>
                        {d}
                    </Text>
                ))}
            </Animated.View>
        </View>
    );
};

interface LoadingProps {
    // Props removed for immediate transition
}

export default function LoadingScreen({ }: LoadingProps) {
    const { colors, theme } = useTheme();
    const bgColor = colors.background;
    
    const pulseScale = useSharedValue(1);
    const contentOpacity = useSharedValue(0);
    const contentTranslateY = useSharedValue(30);
    const barWidth = useSharedValue(0);
    const [percentage, setPercentage] = React.useState(0);

    useEffect(() => {
        // Continuous pulse for the icon
        pulseScale.value = withRepeat(
            withSequence(
                withTiming(1.08, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
                withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.ease) })
            ),
            -1,
            true
        );

        // Entrance animation
        contentOpacity.value = withTiming(1, { duration: 1200 });
        contentTranslateY.value = withTiming(0, { 
            duration: 1200, 
            easing: Easing.out(Easing.back(1.2)) 
        });

        // Progress bar animation + Percentage Odometer logic
        barWidth.value = withTiming(1, { duration: 2500, easing: Easing.inOut(Easing.quad) });

        // Odometer jump logic (5 and 10 increments)
        let current = 0;
        const interval = setInterval(() => {
            const increment = Math.random() > 0.5 ? 5 : 10;
            current = Math.min(current + increment, 100);
            setPercentage(current);
            if (current >= 100) {
                clearInterval(interval);
            }
        }, 220);

        return () => clearInterval(interval);
    }, []);

    const animatedIconStyle = useAnimatedStyle(() => ({
        transform: [{ scale: pulseScale.value }]
    }));

    const animatedContentStyle = useAnimatedStyle(() => ({
        opacity: contentOpacity.value,
        transform: [{ translateY: contentTranslateY.value }]
    }));

    const animatedContainerStyle = useAnimatedStyle(() => ({
        backgroundColor: bgColor,
    }));

    const animatedBarStyle = useAnimatedStyle(() => ({
        width: `${barWidth.value * 100}%`,
        opacity: 0.6
    }));

    return (
        <Animated.View style={[styles.container, animatedContainerStyle, { backgroundColor: colors.background }]}>
            <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
            
            {/* Ambient Deep Glow */}
            <Animated.View style={[styles.glow, { opacity: 1, backgroundColor: `${colors.primary}10` }]} />

            <Animated.View style={[styles.centerContainer, animatedContentStyle]}>
                {/* Glassmorphism Card */}
                <BlurView 
                    intensity={60} 
                    tint={theme === 'dark' ? 'dark' : 'light'} 
                    style={[styles.glassCard, { borderColor: colors.border, backgroundColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.01)' : 'rgba(0,0,0,0.01)' }]}
                >
                    <View style={styles.innerCard}>
                        {/* Recursive Rings */}
                        <View style={[styles.ring, { borderColor: colors.border }]} />
                        <View style={[styles.ring, { width: 180, height: 180, opacity: 0.05, borderColor: colors.border }]} />

                        {/* Central Brand Icon */}
                        <Animated.View 
                            style={[
                                animatedIconStyle,
                                styles.iconContainer,
                                { 
                                    backgroundColor: colors.surface, 
                                    borderColor: `${colors.primary}20`,
                                    shadowColor: colors.primary
                                }
                            ]}
                        >
                            <Ionicons name="school-sharp" size={42} color={colors.primary} />
                        </Animated.View>
                    </View>
                </BlurView>

                {/* Branding Text */}
                <View style={styles.textContainer}>
                    <Text style={[styles.title, { color: colors.text }]}>AKTU BRAND</Text>
                    <View style={[styles.separator, { backgroundColor: colors.primary }]} />
                    <Text style={[styles.subtitle, { color: colors.textMuted }]}>E L I T E   E D I T I O N</Text>
                    
                    {/* 🏎️ Odometer Percentage Indicator */}
                    <View className="flex-row items-center mt-6 mb-1">
                        {percentage >= 100 && <AnimatedDigit value={Math.floor(percentage / 100) % 10} color={colors.primary} />}
                        <AnimatedDigit value={Math.floor(percentage / 10) % 10} color={colors.primary} />
                        <AnimatedDigit value={percentage % 10} color={colors.primary} />
                        <Text style={{ color: colors.primary, fontSize: 10, fontWeight: '900', marginLeft: 2 }}>%</Text>
                    </View>

                    {/* Micro-loading progress bar */}
                    <View style={[styles.progressBarBg, { backgroundColor: `${colors.text}10` }]}>
                        <Animated.View style={[styles.progressBarFill, animatedBarStyle, { backgroundColor: colors.primary }]} />
                    </View>
                </View>
            </Animated.View>

            {/* Bottom Tagline */}
            <Animated.View style={[styles.footer, { opacity: 1 }]}>
                <Text style={[styles.footerText, { color: colors.primary, opacity: 0.3 }]}>SECURE ACADEMIC INFRASTRUCTURE</Text>
                <View className="flex-row gap-1 mt-2">
                    {[0, 1, 2].map(i => (
                        <View key={i} className="w-1 h-1 rounded-full" style={{ backgroundColor: `${colors.primary}40` }} />
                    ))}
                </View>
            </Animated.View>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    centerContainer: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    glow: {
        position: 'absolute',
        width: width * 1.2,
        height: width * 1.2,
        borderRadius: width * 0.6,
    },
    glassCard: {
        width: 140,
        height: 140,
        borderRadius: 40,
        overflow: 'hidden',
        borderWidth: 1,
    },
    innerCard: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    iconContainer: {
        width: 80,
        height: 80,
        borderRadius: 24,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 10,
        elevation: 10,
    },
    ring: {
        position: 'absolute',
        width: 220,
        height: 220,
        borderRadius: 110,
        borderWidth: 1,
    },
    textContainer: {
        marginTop: 40,
        alignItems: 'center',
    },
    title: {
        fontSize: 26,
        fontWeight: '900',
        letterSpacing: 10,
        textTransform: 'uppercase',
    },
    separator: {
        height: 1,
        width: 30,
        marginVertical: 15,
        opacity: 0.5,
    },
    subtitle: {
        fontSize: 8,
        fontWeight: '800',
        letterSpacing: 4,
        textTransform: 'uppercase',
    },
    progressBarBg: {
        width: 100,
        height: 2,
        marginTop: 25,
        borderRadius: 1,
        overflow: 'hidden',
    },
    progressBarFill: {
        width: '30%',
        height: '100%',
        opacity: 0.6,
    },
    footer: {
        position: 'absolute',
        bottom: height * 0.08,
        alignItems: 'center',
    },
    footerText: {
        fontSize: 7,
        fontWeight: '900',
        letterSpacing: 3,
    }
});
