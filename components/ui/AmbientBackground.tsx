import { View } from 'react-native';

export function AmbientBackground() {
  return (
    <View className="absolute inset-0 overflow-hidden" pointerEvents="none">
      <View className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-sunglow/20 dark:bg-sunglow/[0.08]" />
      <View className="absolute -left-28 top-64 h-64 w-64 rounded-full bg-beer/10 dark:bg-beer/[0.04]" />
      <View className="absolute -bottom-24 right-4 h-64 w-64 rounded-full bg-ink/[0.04] dark:bg-white/[0.04]" />
    </View>
  );
}
