import { View } from 'react-native';

import { SpringPressable, Text } from '@/components/ui';
import { type Cents, ZERO_CENTS } from '@/domain/money';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useFormatMoney } from '@/hooks/useCurrency';
import { es } from '@/i18n/es';
import { COLORS } from '@/lib/theme';

export interface MonthlyTrendBarItem {
  readonly monthKey: string;
  readonly year: number;
  readonly monthIndex: number;
  readonly spentCents: Cents;
  readonly isCurrentMonth: boolean;
}

export interface MonthlyTrendChartProps {
  readonly items: readonly MonthlyTrendBarItem[];
  readonly totalCents: Cents;
  readonly selectedMonthKey: string | null;
  readonly onSelectMonth: (monthKey: string | null) => void;
}

const MAX_BAR_HEIGHT = 128;
const MIN_NON_ZERO_BAR_HEIGHT = 12;
const ZERO_BAR_HEIGHT = 6;

function formatMonthLabel(monthIndex: number): string {
  return es.dates.shortMonths[monthIndex] ?? '';
}

export function MonthlyTrendChart({
  items,
  totalCents,
  selectedMonthKey,
  onSelectMonth,
}: MonthlyTrendChartProps) {
  const { isDark } = useAppTheme();
  const formatMoney = useFormatMoney();

  const maxSpent = items.reduce(
    (max, item) => (item.spentCents > max ? item.spentCents : max),
    ZERO_CENTS as number,
  );
  const selectedItem = selectedMonthKey
    ? items.find((item) => item.monthKey === selectedMonthKey)
    : undefined;

  const readoutLabel = selectedItem
    ? `${formatMonthLabel(selectedItem.monthIndex)} ${selectedItem.year}`
    : es.stats.monthlyTrendTotalLabel;
  const readoutAmount = formatMoney(selectedItem ? selectedItem.spentCents : totalCents);

  return (
    <View
      accessibilityLabel={es.stats.monthlyTrendA11y}
      className="gap-4"
      testID="stats-monthly-trend-chart"
    >
      <View className="flex-row items-baseline justify-between gap-3">
        <View className="flex-1">
          <Text testID="stats-month-selected-label" tone="muted" variant="caption">
            {readoutLabel}
          </Text>
          <Text
            className="mt-0.5 font-bold"
            style={{ fontVariant: ['tabular-nums'] }}
            testID="stats-month-selected-amount"
            variant="title"
          >
            {readoutAmount}
          </Text>
        </View>
      </View>

      <View className="flex-row items-end justify-between gap-2 pt-2">
        {items.map((item) => {
          const isSelected = selectedMonthKey === item.monthKey;
          const isHighlighted = isSelected || (selectedMonthKey === null && item.isCurrentMonth);
          const isDimmed = selectedMonthKey !== null && !isSelected;

          const barHeight =
            item.spentCents <= ZERO_CENTS || maxSpent <= 0
              ? ZERO_BAR_HEIGHT
              : Math.max(
                  MIN_NON_ZERO_BAR_HEIGHT,
                  Math.round((item.spentCents / maxSpent) * MAX_BAR_HEIGHT),
                );

          const barColor =
            item.spentCents <= ZERO_CENTS
              ? isDark
                ? `${COLORS.white}1C`
                : `${COLORS.ink}18`
              : isHighlighted
                ? COLORS.rose
                : isDark
                  ? `${COLORS.white}CC`
                  : `${COLORS.ink}CC`;

          const label = formatMonthLabel(item.monthIndex);

          return (
            <View className="flex-1 items-center" key={item.monthKey}>
              <SpringPressable
                accessibilityLabel={`${label} ${item.year}: ${formatMoney(item.spentCents)}`}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                className="w-full items-center"
                haptic="selection"
                onPress={() => onSelectMonth(isSelected ? null : item.monthKey)}
                scaleTo={0.95}
                style={{ opacity: isDimmed ? 0.45 : 1 }}
                testID={`stats-month-bar-${item.monthKey}`}
              >
                <View
                  className="w-full items-center justify-end"
                  style={{ height: MAX_BAR_HEIGHT + 8 }}
                >
                  <View
                    className="w-8 rounded-t-xl rounded-b-md"
                    style={{
                      height: barHeight,
                      backgroundColor: barColor,
                    }}
                  />
                </View>

                <Text className="mt-2" tone={isHighlighted ? 'accent' : 'muted'} variant="caption">
                  {label}
                </Text>
              </SpringPressable>
            </View>
          );
        })}
      </View>

      <Text className="text-center" tone="muted" variant="caption">
        {es.stats.monthlyTrendTapHint}
      </Text>
    </View>
  );
}
