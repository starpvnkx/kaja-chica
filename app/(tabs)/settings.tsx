import { Settings } from 'lucide-react-native';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AmbientBackground, Card, Text } from '@/components/ui';
import { es } from '@/i18n/es';
import { COLORS } from '@/lib/theme';

export default function SettingsScreen() {
  return (
    <View className="flex-1 bg-ink">
      <AmbientBackground />
      <SafeAreaView className="flex-1 px-5 pt-3" edges={['top']}>
        <Text accessibilityRole="header" variant="title">
          {es.placeholders.settingsTitle}
        </Text>
        <View className="mt-5">
          <Card className="items-center py-8" variant="glass">
            <View className="mb-3 h-12 w-12 items-center justify-center rounded-2xl border border-lime/25 bg-lime/15">
              <Settings color={COLORS.lime} size={22} strokeWidth={1.8} />
            </View>
            <Text className="text-center" tone="muted" variant="body">
              {es.placeholders.settingsDescription}
            </Text>
          </Card>
        </View>
      </SafeAreaView>
    </View>
  );
}
