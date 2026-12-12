import '../global.css';

import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { type ErrorBoundaryProps, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { OnboardingFlow } from '@/components/onboarding/OnboardingFlow';
import { BiometricLockGate } from '@/components/security/BiometricLockGate';
import { db } from '@/db/client';
import migrations from '@/db/migrations/migrations';
import { useAppTheme } from '@/hooks/useAppTheme';
import { es } from '@/i18n/es';
import { triggerHaptic } from '@/lib/haptics';
import { configureNotificationHandler } from '@/lib/notifications';
import { COLORS } from '@/lib/theme';
import { type CompleteOnboardingInput, completeOnboarding } from '@/services/completeOnboarding';
import { useSettingsStore } from '@/stores/settingsStore';

configureNotificationHandler();

export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  return (
    <SafeAreaView className="flex-1 items-center justify-center bg-ink px-6">
      <StatusBar style="light" />
      <Text className="text-center text-xl font-bold text-flame">{es.errors.unexpectedTitle}</Text>
      <Text className="mt-3 text-center text-base text-white">
        {es.errors.unexpectedDescription}
      </Text>
      <Pressable
        accessibilityRole="button"
        className="mt-6 rounded-2xl bg-ink px-6 py-3"
        onPress={retry}
      >
        <Text className="text-base font-semibold text-white">{es.errors.retryAction}</Text>
      </Pressable>
    </SafeAreaView>
  );
}

export default function RootLayout() {
  const { success, error } = useMigrations(db, migrations);
  const hydrateSettings = useSettingsStore((state) => state.hydrate);
  const hydrated = useSettingsStore((state) => state.hydrated);
  const onboardingCompleted = useSettingsStore((state) => state.onboardingCompleted);
  const currencyCode = useSettingsStore((state) => state.currencyCode);
  const { isDark } = useAppTheme();
  const [isCompletingOnboarding, setIsCompletingOnboarding] = useState(false);

  useEffect(() => {
    if (success && !hydrated) {
      hydrateSettings(db);
    }
  }, [success, hydrated, hydrateSettings]);

  const handleCompleteOnboarding = (input: CompleteOnboardingInput) => {
    if (isCompletingOnboarding) {
      return;
    }
    setIsCompletingOnboarding(true);
    try {
      completeOnboarding(db, input);
      hydrateSettings(db);
      triggerHaptic('success');
    } finally {
      setIsCompletingOnboarding(false);
    }
  };

  if (error) {
    return (
      <SafeAreaProvider>
        <SafeAreaView className="flex-1 items-center justify-center bg-ink px-6">
          <StatusBar style="light" />
          <Text className="text-center text-xl font-bold text-flame">
            {es.database.migrationErrorTitle}
          </Text>
          <Text className="mt-3 text-center text-base text-white">
            {es.database.migrationErrorDescription}
          </Text>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  if (!success || !hydrated) {
    return (
      <SafeAreaProvider>
        <SafeAreaView className="flex-1 items-center justify-center bg-ink px-6">
          <StatusBar style="light" />
          <Text className="text-base text-white">{es.database.migrating}</Text>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  if (!onboardingCompleted) {
    return (
      <SafeAreaProvider>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <OnboardingFlow
          initialCurrency={currencyCode}
          isSubmitting={isCompletingOnboarding}
          onComplete={handleCompleteOnboarding}
        />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <BiometricLockGate>
        <View className="flex-1 bg-white dark:bg-ink">
          <Stack
            screenOptions={{
              headerShown: false,
              animation: 'ios_from_right',
              contentStyle: { backgroundColor: isDark ? COLORS.ink : COLORS.white },
            }}
          >
            <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
            <Stack.Screen
              name="pocket/new"
              options={{ presentation: 'modal', animation: 'fade_from_bottom' }}
            />
            <Stack.Screen name="pocket/[id]" />
            <Stack.Screen
              name="expense/new"
              options={{ presentation: 'modal', animation: 'fade_from_bottom' }}
            />
            <Stack.Screen
              name="income/new"
              options={{ presentation: 'modal', animation: 'fade_from_bottom' }}
            />
            <Stack.Screen
              name="transfer/new"
              options={{ presentation: 'modal', animation: 'fade_from_bottom' }}
            />
            <Stack.Screen name="rules/index" />
            <Stack.Screen
              name="rules/new"
              options={{ presentation: 'modal', animation: 'fade_from_bottom' }}
            />
            <Stack.Screen name="history/index" />
          </Stack>
        </View>
      </BiometricLockGate>
    </SafeAreaProvider>
  );
}
