import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { es } from '@/i18n/es';

export default function HomeScreen() {
  return (
    <SafeAreaView className="flex-1 bg-ink">
      <View className="flex-1 items-center justify-center px-6">
        <Text accessibilityRole="header" className="text-4xl font-bold tracking-tight text-white">
          {es.app.brandName}
          <Text className="text-lime">{es.app.brandDot}</Text>
        </Text>
        <Text className="mt-3 text-center text-base text-white/70">{es.app.tagline}</Text>
      </View>
    </SafeAreaView>
  );
}
