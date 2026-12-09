import { View } from 'react-native';

import { PocketIconGlyph } from '@/components/pockets/PocketIcon';
import { SpringPressable, Text } from '@/components/ui';
import type { Cents } from '@/domain/money';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useFormatMoney } from '@/hooks/useCurrency';
import { es } from '@/i18n/es';
import { COLORS } from '@/lib/theme';

import { getChartSliceColor } from './chartPalette';

export interface SpendingBarItem {
  readonly id: string;
  readonly label: string;
  readonly icon: string | null;
  readonly amountCents: Cents;
  readonly share: number;
  readonly sharePercent: number;
}

export interface PocketSpendingBarsProps {
  readonly items: readonly SpendingBarItem[];
  readonly selectedId: string | null;
  readonly onSelect: (id: string | null) => void;
}

export function PocketSpendingBars({ items, selectedId, onSelect }: PocketSpendingBarsProps) {
  const { isDark } = useAppTheme();
  const formatMoney = useFormatMoney();
  const maxSpent = items.reduce(
    (max, item) => (item.amountCents > max ? item.amountCents : max),
    0,
  );

  return (
    <View className="gap-2.5" testID="stats-spending-bars">
      {items.map((item, index) => {
        const isSelected = selectedId === item.id;
        const isDimmed = selectedId !== null && !isSelected;
        const barColor = getChartSliceColor(index, isDark);
        const widthPercent =
          maxSpent > 0 ? Math.max(6, Math.round((item.amountCents / maxSpent) * 100)) : 0;
        const formattedAmount = formatMoney(item.amountCents);
        const iconColor = isDark ? COLORS.white : COLORS.ink;

        return (
          <SpringPressable
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            className={`rounded-[20px] border px-3.5 py-3 ${
              isSelected
                ? 'border-ink bg-white dark:border-rose/70 dark:bg-surface'
                : 'border-ink/10 bg-white/80 dark:border-white/10 dark:bg-surface/60'
            }`}
            haptic="selection"
            key={item.id}
            onPress={() => onSelect(isSelected ? null : item.id)}
            scaleTo={0.98}
            style={{ opacity: isDimmed ? 0.55 : 1 }}
            testID={`stats-bar-${item.id}`}
          >
            <View className="flex-row items-center justify-between gap-3">
              <View className="flex-1 flex-row items-center gap-2.5">
                <View className="h-3 w-3 rounded-full" style={{ backgroundColor: barColor }} />
                {item.icon ? (
                  <PocketIconGlyph color={iconColor} icon={item.icon} size={16} />
                ) : null}
                <Text className="flex-1" numberOfLines={1} variant="subtitle">
                  {item.label}
                </Text>
              </View>

              <View className="flex-row items-center gap-2">
                <Text tone="muted" variant="caption">
                  {`${item.sharePercent}%`}
                </Text>
                <Text
                  className="font-semibold"
                  style={{ fontVariant: ['tabular-nums'] }}
                  testID={`stats-bar-amount-${item.id}`}
                  variant="subtitle"
                >
                  {formattedAmount}
                </Text>
              </View>
            </View>

            <View className="mt-2.5 h-2 overflow-hidden rounded-full bg-ink/10 dark:bg-white/10">
              <View
                className="h-full rounded-full"
                style={{
                  width: `${widthPercent}%`,
                  backgroundColor: barColor,
                }}
              />
            </View>

            {isSelected ? (
              <View
                className="mt-2.5 flex-row items-center justify-between border-t border-ink/10 pt-2 dark:border-white/10"
                testID="stats-selected-detail"
              >
                <Text tone="muted" variant="caption">
                  {es.stats.shareOfTotal(item.sharePercent)}
                </Text>
                <Text
                  className="font-semibold"
                  style={{ fontVariant: ['tabular-nums'] }}
                  testID="stats-selected-amount"
                  tone="accent"
                  variant="caption"
                >
                  {formattedAmount}
                </Text>
              </View>
            ) : null}
          </SpringPressable>
        );
      })}
    </View>
  );
}
