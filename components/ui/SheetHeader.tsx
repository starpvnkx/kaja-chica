import { X } from 'lucide-react-native';
import { View } from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';
import { es } from '@/i18n/es';
import { COLORS } from '@/lib/theme';

import { SpringPressable } from './SpringPressable';
import { Text } from './Text';

export interface SheetHeaderProps {
  readonly title: string;
  readonly onClose: () => void;
}

export function SheetHeader({ title, onClose }: SheetHeaderProps) {
  const { isDark } = useAppTheme();

  return (
    <View className="px-5 pb-3 pt-2">
      <View className="mb-3 items-center">
        <View className="h-1.5 w-10 rounded-full bg-ink/20 dark:bg-white/25" />
      </View>
      <View className="flex-row items-center justify-between">
        <Text accessibilityRole="header" variant="title">
          {title}
        </Text>
        <SpringPressable
          accessibilityLabel={es.pockets.closeA11y}
          accessibilityRole="button"
          className="h-10 w-10 items-center justify-center rounded-full border border-ink/10 bg-white/90 dark:border-white/15 dark:bg-surface/75"
          haptic="light"
          onPress={onClose}
          scaleTo={0.92}
        >
          <X color={isDark ? COLORS.white : COLORS.ink} size={18} strokeWidth={2.2} />
        </SpringPressable>
      </View>
    </View>
  );
}
