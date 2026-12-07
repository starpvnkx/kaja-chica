import '../global.css';

import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { type ErrorBoundaryProps, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { db } from '@/db/client';
import migrations from '@/db/migrations/migrations';
import { es } from '@/i18n/es';
import { COLORS } from '@/lib/theme';

export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  return (
    <SafeAreaView className="flex-1 items-center justify-center bg-ink px-6">
      <StatusBar style="light" />
      <Text className="text-center text-xl font-bold text-coral">{es.errors.unexpectedTitle}</Text>
      <Text className="mt-3 text-center text-base text-white">
        {es.errors.unexpectedDescription}
      </Text>
      <Pressable
        accessibilityRole="button"
        className="mt-6 rounded-2xl bg-royal px-6 py-3"
        onPress={retry}
      >
        <Text className="text-base font-semibold text-white">{es.errors.retryAction}</Text>
      </Pressable>
    </SafeAreaView>
  );
}

export default function RootLayout() {
  const { success, error } = useMigrations(db, migrations);

  if (error) {
    return (
      <SafeAreaProvider>
        <SafeAreaView className="flex-1 items-center justify-center bg-ink px-6">
          <StatusBar style="light" />
          <Text className="text-center text-xl font-bold text-coral">
            {es.database.migrationErrorTitle}
          </Text>
          <Text className="mt-3 text-center text-base text-white">
            {es.database.migrationErrorDescription}
          </Text>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  if (!success) {
    return (
      <SafeAreaProvider>
        <SafeAreaView className="flex-1 items-center justify-center bg-ink px-6">
          <StatusBar style="light" />
          <Text className="text-base text-white">{es.database.migrating}</Text>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <View className="flex-1 bg-ink">
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: COLORS.ink },
          }}
        >
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="pocket/new" options={{ presentation: 'modal' }} />
          <Stack.Screen name="pocket/[id]" />
          <Stack.Screen name="expense/new" options={{ presentation: 'modal' }} />
        </Stack>
      </View>
    </SafeAreaProvider>
  );
}
