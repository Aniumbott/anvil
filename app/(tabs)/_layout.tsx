import React from 'react';
import { Tabs } from 'expo-router';
import { Dumbbell, CalendarDays, Activity, Sparkles, User } from 'lucide-react-native';
import { Platform } from 'react-native';
import { useTheme } from '@/design/theme';
import { brutalistIconProps } from '@/design/iconProps';

export default function TabsLayout() {
  const { colors } = useTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: true,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopWidth: 2,
          borderTopColor: colors.border,
          height: Platform.OS === 'web' ? 64 : 88,
          paddingBottom: Platform.OS === 'web' ? 8 : 32,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontFamily: 'SpaceGrotesk_700Bold',
          fontSize: 11,
          letterSpacing: 1.5,
          textTransform: 'uppercase',
          marginTop: 2,
        },
        tabBarActiveTintColor: colors.fg,
        tabBarInactiveTintColor: colors.mutedFg,
      }}
    >
      <Tabs.Screen
        name="train"
        options={{
          title: 'Train',
          tabBarIcon: ({ color, size }) => (
            <Dumbbell color={color} size={size} {...brutalistIconProps} />
          ),
        }}
      />
      <Tabs.Screen
        name="plan"
        options={{
          title: 'Plan',
          tabBarIcon: ({ color, size }) => (
            <CalendarDays color={color} size={size} {...brutalistIconProps} />
          ),
        }}
      />
      <Tabs.Screen
        name="body"
        options={{
          title: 'Body',
          tabBarIcon: ({ color, size }) => (
            <Activity color={color} size={size} {...brutalistIconProps} />
          ),
        }}
      />
      <Tabs.Screen
        name="coach"
        options={{
          title: 'Coach',
          tabBarIcon: ({ color, size }) => (
            <Sparkles color={color} size={size} {...brutalistIconProps} />
          ),
        }}
      />
      <Tabs.Screen
        name="you"
        options={{
          title: 'You',
          tabBarIcon: ({ color, size }) => (
            <User color={color} size={size} {...brutalistIconProps} />
          ),
        }}
      />
    </Tabs>
  );
}
