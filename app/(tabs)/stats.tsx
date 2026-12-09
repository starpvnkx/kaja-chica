import { BarChart3 } from 'lucide-react-native';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AmbientBackground, Card, Text } from '@/components/ui';
import { es } from '@/i18n/es';
import { COLORS } from '@/lib/theme';

export default function StatsScreen() {
  return (
    <View className="flex-1 bg-white dark:bg-ink">
      <AmbientBackground />
      <SafeAreaView className="flex-1 px-5 pt-3" edges={['top']}>
        <Text accessibilityRole="header" variant="title">
          {es.placeholders.statsTitle}
        </Text>
        <View className="mt-5">
          <Card className="items-center py-8" variant="glass">
            <View className="mb-3 h-12 w-12 items-center justify-center rounded-2xl border border-ink bg-ink dark:border-sunglow/25 dark:bg-sunglow/15">
              <BarChart3 color={COLORS.sunglow} size={22} strokeWidth={1.8} />
            </View>
            <Text className="text-center" tone="muted" variant="body">
              {es.placeholders.statsDescription}
            </Text>
          </Card>
        </View>
      </SafeAreaView>
    </View>
  );
}
