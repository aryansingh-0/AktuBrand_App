import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../context/ThemeContext';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function BackgroundGlows() {
  const { colors, theme } = useTheme();

  const isDark = theme === 'dark';
  
  // 🎨 Adaptive Opacity: Glows are much softer in light mode to prevent "staining"
  const baseOpacity = isDark ? 1 : 0.4;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {/* 🔮 Top Right Glow (Primary) */}
      <View 
        style={[
          styles.glowBase,
          { 
            top: -100, 
            right: -150, 
            width: 500, 
            height: 500, 
            borderRadius: 250,
            opacity: 0.12 * baseOpacity
          }
        ]} 
      >
        <LinearGradient 
          colors={[`${colors.primary}90`, `${colors.primary}40`, 'transparent']} 
          locations={[0, 0.3, 1]}
          style={{ flex: 1 }} 
        />
      </View>

      {/* 🌊 Center Left Glow (Ambient) */}
      <View 
        style={[
          styles.glowBase,
          { 
            top: 700, // 🛡️ Repositioned to avoid overlap with Top Right
            left: -200, 
            width: 450, 
            height: 450, 
            borderRadius: 225,
            opacity: 0.1 * baseOpacity
          }
        ]} 
      >
        <LinearGradient 
          colors={[`${colors.primary}70`, `${colors.primary}30`, 'transparent']} 
          locations={[0, 0.4, 1]}
          style={{ flex: 1 }} 
        />
      </View>

      {/* 🌈 Bottom Right Glow (Deep) */}
      <View 
        style={[
          styles.glowBase,
          { 
            top: 1400, // 🛡️ Repositioned to avoid overlap
            right: -180, 
            width: 550, 
            height: 550, 
            borderRadius: 275,
            opacity: 0.1 * baseOpacity
          }
        ]} 
      >
        <LinearGradient 
          colors={[`${colors.primary}80`, `${colors.primary}30`, 'transparent']} 
          locations={[0, 0.4, 1]}
          style={{ flex: 1 }} 
        />
      </View>

      {/* 🕯️ Bottom Left Glow (Subtle) */}
      <View 
        style={[
          styles.glowBase,
          { 
            top: 2100, // 🛡️ Spread out vertically to avoid overlapping
            left: -120, 
            width: 350, 
            height: 350, 
            borderRadius: 175,
            opacity: 0.08 * baseOpacity
          }
        ]} 
      >
        <LinearGradient 
          colors={[`${colors.primary}60`, `${colors.primary}20`, 'transparent']} 
          locations={[0, 0.5, 1]}
          style={{ flex: 1 }} 
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  glowBase: {
    position: 'absolute',
    overflow: 'hidden',
  }
});
