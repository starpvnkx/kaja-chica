import { View } from 'react-native';

export function AmbientBackground() {
  return (
    <View className="absolute inset-0 overflow-hidden" pointerEvents="none">
      <View className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-royal/[0.08] dark:bg-royal/15" />
      <View className="absolute -left-28 top-64 h-64 w-64 rounded-full bg-lime/20 dark:bg-lime/[0.06]" />
      <View className="absolute -bottom-24 right-4 h-64 w-64 rounded-full bg-royal/[0.06] dark:bg-royal/10" />
    </View>
  );
}
