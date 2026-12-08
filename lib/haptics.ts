import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

export type HapticFeedbackType = 'light' | 'selection' | 'success' | 'none';

export function triggerHaptic(type: HapticFeedbackType): void {
  if (type === 'none' || Platform.OS === 'web') {
    return;
  }

  try {
    if (type === 'selection') {
      void Haptics.selectionAsync();
      return;
    }
    if (type === 'success') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      return;
    }
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  } catch {
    // Ignore when haptics hardware is unavailable
  }
}
