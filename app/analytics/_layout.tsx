import React from 'react';
import { Stack } from 'expo-router';

export default function AnalyticsLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#F1EFE6' },
        animation: 'none',
      }}
    />
  );
}
