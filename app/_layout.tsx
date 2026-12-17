import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { colors } from '@/theme';
import { useTrips } from '@/store/trips';
import { useBudget } from '@/store/budget';

export default function RootLayout() {
  useEffect(() => { void useTrips.getState().hydrate(); }, []);
  useEffect(() => { void useBudget.getState().hydrate(); }, []);
  return <><StatusBar style="dark" /><Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.canvas } }} /></>;
}
