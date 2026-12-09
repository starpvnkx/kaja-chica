import { ArrowDownLeft, ArrowUpRight, ChevronRight, FolderPlus } from 'lucide-react-native';
import { Modal, Pressable, View } from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';
import { es } from '@/i18n/es';
import { COLORS } from '@/lib/theme';

import { GlassBackdrop } from './GlassBackdrop';
import { SpringPressable } from './SpringPressable';
import { Text } from './Text';

export interface QuickActionMenuProps {
  readonly visible: boolean;
  readonly bottomOffset: number;
  readonly onClose: () => void;
  readonly onSelectExpense: () => void;
  readonly onSelectIncome: () => void;
  readonly onSelectPocket: () => void;
}

export function QuickActionMenu({
  visible,
  bottomOffset,
  onClose,
  onSelectExpense,
  onSelectIncome,
  onSelectPocket,
}: QuickActionMenuProps) {
  const { isDark } = useAppTheme();
  const chevronColor = isDark ? `${COLORS.white}66` : `${COLORS.ink}55`;

  return (
    <Modal
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
      transparent
      visible={visible}
    >
      <View className="flex-1">
        <Pressable
          accessibilityLabel={es.tabs.quickAddCloseA11y}
          accessibilityRole="button"
          className="absolute inset-0 bg-ink/55"
          onPress={onClose}
          testID="quick-action-backdrop"
        />

        <View
          className="absolute inset-x-5"
          pointerEvents="box-none"
          style={{
            bottom: bottomOffset,
            shadowColor: COLORS.ink,
            shadowOffset: { width: 0, height: 14 },
            shadowOpacity: isDark ? 0.6 : 0.2,
            shadowRadius: 24,
            elevation: 18,
          }}
        >
          <View
            className="relative overflow-hidden rounded-[26px] border border-ink/10 bg-white/95 dark:border-white/15 dark:bg-surface/85"
            testID="quick-action-menu"
          >
            <GlassBackdrop intensity={44} />
            <View
              className="absolute inset-x-8 top-0 h-px bg-white dark:bg-white/25"
              pointerEvents="none"
            />

            <View className="px-4 pb-2 pt-3.5">
              <Text tone="muted" variant="label">
                {es.tabs.quickAddTitle}
              </Text>
            </View>

            <SpringPressable
              accessibilityRole="button"
              className="flex-row items-center gap-3.5 px-4 py-3.5"
              haptic="light"
              onPress={onSelectExpense}
              scaleTo={0.98}
              testID="quick-action-expense"
            >
              <View className="h-11 w-11 items-center justify-center rounded-2xl border border-beer/30 bg-beer/15">
                <ArrowUpRight color={COLORS.beer} size={20} strokeWidth={2.2} />
              </View>
              <View className="flex-1">
                <Text variant="subtitle">{es.tabs.quickAddExpenseTitle}</Text>
                <Text className="mt-0.5" tone="muted" variant="caption">
                  {es.tabs.quickAddExpenseSubtitle}
                </Text>
              </View>
              <ChevronRight color={chevronColor} size={18} strokeWidth={2} />
            </SpringPressable>

            <View className="ml-[72px] h-px bg-ink/10 dark:bg-white/10" />

            <SpringPressable
              accessibilityRole="button"
              className="flex-row items-center gap-3.5 px-4 py-3.5"
              haptic="light"
              onPress={onSelectIncome}
              scaleTo={0.98}
              testID="quick-action-income"
            >
              <View className="h-11 w-11 items-center justify-center rounded-2xl border border-ink bg-ink dark:border-sunglow/25 dark:bg-sunglow/15">
                <ArrowDownLeft color={COLORS.sunglow} size={20} strokeWidth={2.2} />
              </View>
              <View className="flex-1">
                <Text variant="subtitle">{es.tabs.quickAddIncomeTitle}</Text>
                <Text className="mt-0.5" tone="muted" variant="caption">
                  {es.tabs.quickAddIncomeSubtitle}
                </Text>
              </View>
              <ChevronRight color={chevronColor} size={18} strokeWidth={2} />
            </SpringPressable>

            <View className="ml-[72px] h-px bg-ink/10 dark:bg-white/10" />

            <SpringPressable
              accessibilityRole="button"
              className="flex-row items-center gap-3.5 px-4 py-3.5"
              haptic="light"
              onPress={onSelectPocket}
              scaleTo={0.98}
              testID="quick-action-pocket"
            >
              <View className="h-11 w-11 items-center justify-center rounded-2xl border border-blueberry/25 bg-blueberry/15 dark:border-blueberry/35 dark:bg-blueberry/20">
                <FolderPlus color={COLORS.blueberry} size={20} strokeWidth={2} />
              </View>
              <View className="flex-1">
                <Text variant="subtitle">{es.tabs.quickAddPocketTitle}</Text>
                <Text className="mt-0.5" tone="muted" variant="caption">
                  {es.tabs.quickAddPocketSubtitle}
                </Text>
              </View>
              <ChevronRight color={chevronColor} size={18} strokeWidth={2} />
            </SpringPressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
