import React from 'react';
import { Tabs } from 'expo-router';
import { Platform } from 'react-native';
import { useTheme } from '@/design/theme';
import { haptic } from '@/lib/haptics';
import {
  DumbbellBrut,
  BodyBrut,
  SparkBrut,
  ToolsBrut,
  UserBrut,
} from '@/components/ui/icons/BrutalistIcons';

/**
 * Bottom tab structure (5 tabs, max per accessibility guidelines):
 *   Train  · Body · Coach · Tools · You
 *
 * Plan tab content was folded into Train so the home tab has the active
 * program + custom workout + library shortcuts immediately visible.
 *
 * Active tab uses a filled icon variant + accent color so the current
 * destination reads at a glance. Inactive tabs are outlined.
 */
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
      screenListeners={{
        tabPress: () => {
          haptic.light();
        },
      }}
    >
      <Tabs.Screen
        name="train"
        options={{
          title: 'Train',
          tabBarIcon: ({ color, size, focused }) => (
            <DumbbellBrut color={color} size={size} strokeWidth={2.5} filled={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="body"
        options={{
          title: 'Body',
          tabBarIcon: ({ color, size, focused }) => (
            <BodyBrut color={color} size={size} strokeWidth={2.5} filled={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="coach"
        options={{
          title: 'Coach',
          tabBarIcon: ({ color, size, focused }) => (
            <SparkBrut color={color} size={size} strokeWidth={2.5} filled={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="tools"
        options={{
          title: 'Tools',
          tabBarIcon: ({ color, size, focused }) => (
            <ToolsBrut color={color} size={size} strokeWidth={2.5} filled={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="you"
        options={{
          title: 'You',
          tabBarIcon: ({ color, size, focused }) => (
            <UserBrut color={color} size={size} strokeWidth={2.5} filled={focused} />
          ),
        }}
      />
      {/* Plan tab is folded into Train. Hide the route from the tab bar
          but keep it reachable via deep link / programmatic navigation. */}
      <Tabs.Screen
        name="plan"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}
