import React from 'react';
import { Stack } from 'expo-router';

export default function SessionLayout() {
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
