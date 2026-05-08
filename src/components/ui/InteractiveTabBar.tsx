import { Ionicons } from '@expo/vector-icons';
import { MaterialTopTabBarProps } from '@react-navigation/material-top-tabs';
import { BlurView } from 'expo-blur';
import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View
} from 'react-native';
import Animated, {
  useSharedValue,
  withSpring
} from 'react-native-reanimated';

import { useTheme } from '../../context/ThemeContext';



const MARGIN = 20;
const INDICATOR_SIZE = 40;

export default function InteractiveTabBar({ state, descriptors, navigation }: MaterialTopTabBarProps) {

  const { colors, theme } = useTheme();
  const { width: SCREEN_WIDTH } = useWindowDimensions();

  const TAB_BAR_WIDTH = SCREEN_WIDTH - (MARGIN * 2);
  const TAB_WIDTH = TAB_BAR_WIDTH / 4;

  const progress = useSharedValue(state.index);

  React.useEffect(() => {
    progress.value = withSpring(state.index, {
      damping: 18,
      stiffness: 120,
      mass: 1,
    });
  }, [state.index]);




  return (
    <Animated.View style={[
      styles.shadowContainer,
      {
        bottom: 0,
      }
    ]}>
      <View style={[
        styles.container,
        {
          borderWidth: 1,
          borderColor: theme === 'dark' ? 'rgba(255, 255, 255, 0.41)' : 'rgba(255,255,255,0.5)',
        }
      ]}>
        <BlurView
          intensity={100}
          tint={theme === 'dark' ? 'dark' : 'light'}
          style={[
            StyleSheet.absoluteFill,
            {
              backgroundColor: theme === 'dark' ? 'rgba(0,0,0,0.83)' : 'rgba(255,255,255,0.83)',
            }
          ]}
        />


        <View style={styles.tabContent}>
          {state.routes.map((route, index) => {
            const { options } = descriptors[route.key];
            const isFocused = state.index === index;

            const onPress = () => {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              });

              if (!isFocused && !event.defaultPrevented) {
                navigation.navigate(route.name);
              }
            };

            const label = options.tabBarLabel !== undefined
              ? options.tabBarLabel
              : options.title !== undefined
                ? options.title
                : route.name;

            let iconName: keyof typeof Ionicons.glyphMap;
            if (route.name === 'HomeTab') iconName = isFocused ? 'home' : 'home-outline';
            else if (route.name === 'ResultTab') iconName = isFocused ? 'stats-chart' : 'stats-chart-outline';
            else if (route.name === 'CircularTab') iconName = isFocused ? 'notifications' : 'notifications-outline';
            else if (route.name === 'PYQTab') iconName = isFocused ? 'book' : 'book-outline';
            else iconName = 'help-circle-outline';

            return (
              <TouchableOpacity
                key={route.key}
                onPress={onPress}
                style={styles.tabItem}
                activeOpacity={0.7}
              >
                <Ionicons
                  name={iconName}
                  size={22}
                  color={isFocused ? colors.primary : colors.textMuted}
                />
                <Text style={[
                  styles.label,
                  { color: isFocused ? colors.primary : colors.textMuted }
                ]}
                >
                  {label as string}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  shadowContainer: {
    position: 'absolute',
    left: MARGIN,
    right: MARGIN,
    height: 65,
    elevation: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
  },
  container: {
    flex: 1,
    borderRadius: 35,
    overflow: 'hidden',
  },
  tabContent: {
    flexDirection: 'row',
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
  },
  indicator: {
    position: 'absolute',
    height: INDICATOR_SIZE,
    width: INDICATOR_SIZE,
    borderRadius: INDICATOR_SIZE / 2,
    top: (65 - INDICATOR_SIZE) / 2 - 2, // Slightly offset up for better alignment with icons
  },
  label: {
    fontSize: 10,
    fontWeight: '800', // Premium Extra Bold
    marginTop: 2,
  }
});


