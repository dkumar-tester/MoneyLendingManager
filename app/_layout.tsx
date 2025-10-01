import { Stack } from 'expo-router';
import { LoanProvider } from '../contexts/LoanContext';
import { useFonts } from 'expo-font';
import { useEffect } from 'react';
import * as SplashScreen from 'expo-splash-screen';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded] = useFonts({});

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <LoanProvider>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="add-loan" options={{ title: 'Add New Loan', presentation: 'modal' }} />
        <Stack.Screen name="loan-detail" options={{ title: 'Loan Details' }} />
        <Stack.Screen name="add-payment" options={{ title: 'Record Payment', presentation: 'modal' }} />
      </Stack>
    </LoanProvider>
  );
}