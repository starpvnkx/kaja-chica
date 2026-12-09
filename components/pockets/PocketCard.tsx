import { View } from 'react-native';

import { Card, ProgressBar, Text } from '@/components/ui';
import { ZERO_CENTS, cents } from '@/domain/money';
import type { PeriodType } from '@/domain/types';
import { useFormatMoney } from '@/hooks/useCurrency';
import type { PocketSummary } from '@/hooks/usePockets';
import { es } from '@/i18n/es';

import { PocketIcon } from './PocketIcon';

export interface PocketCardProps {
  readonly summary: PocketSummary;
  readonly onPress?: (pocketId: string) => void;
  readonly testID?: string;
}

function getPeriodLabel(period: PeriodType): string {
  switch (period) {
    case 'weekly':
      return es.pockets.periodWeekly;
    case 'biweekly':
      return es.pockets.periodBiweekly;
    case 'monthly':
    default:
      return es.pockets.periodMonthly;
  }
}

export function PocketCard({ summary, onPress, testID }: PocketCardProps) {
  const formatMoney = useFormatMoney();
  const {
    pocket,
    spentCents,
    carryOverCents,
    effectiveBudgetCents,
    remainingCents,
    progress,
    nearLimit,
    critical,
    exceeded,
  } = summary;
  const periodLabel = getPeriodLabel(pocket.period);

  const statusText = exceeded
    ? es.pockets.exceededBy(formatMoney(cents(Math.abs(remainingCents))))
    : nearLimit || critical
      ? es.pockets.nearLimitRemaining(formatMoney(remainingCents))
      : es.pockets.remaining(formatMoney(remainingCents));

  const carryOverRatio =
    effectiveBudgetCents > ZERO_CENTS && carryOverCents > ZERO_CENTS
      ? carryOverCents / effectiveBudgetCents
      : 0;

  const iconColor = critical ? 'flame' : pocket.color;
  const statusTone = critical ? 'danger' : nearLimit ? 'warning' : 'muted';

  return (
    <Card
      accessibilityLabel={`${pocket.name}, ${statusText}`}
      onPress={onPress ? () => onPress(pocket.id) : undefined}
      testID={testID ?? `pocket-card-${pocket.id}`}
      variant="glass"
    >
      <View className="flex-row items-center gap-3">
        <PocketIcon color={iconColor} icon={pocket.icon} />
        <View className="min-w-0 flex-1">
          <View className="flex-row items-center justify-between gap-2">
            <Text className="shrink" numberOfLines={1} variant="subtitle">
              {pocket.name}
            </Text>
            <Text tone={critical ? 'danger' : nearLimit ? 'warning' : 'default'} variant="amount">
              {formatMoney(spentCents)}
            </Text>
          </View>
          <View className="mt-0.5 flex-row items-center justify-between gap-2">
            <Text tone="muted" variant="caption">
              {periodLabel}
            </Text>
            <Text tabular tone="muted" variant="caption">
              {es.pockets.spentOfBudget(formatMoney(spentCents), formatMoney(effectiveBudgetCents))}
            </Text>
          </View>
        </View>
      </View>

      <View className="mt-3.5 gap-2">
        <ProgressBar
          accessibilityLabel={pocket.name}
          carryOverRatio={carryOverRatio}
          exceeded={critical}
          progress={progress}
          size="md"
          warning={nearLimit}
        />
        <View className="flex-row flex-wrap items-center justify-between gap-2">
          <Text tabular tone={statusTone} variant="caption">
            {statusText}
          </Text>
          {carryOverCents > ZERO_CENTS ? (
            <View className="rounded-full border border-volt/40 bg-volt/15 px-2 py-0.5">
              <Text tabular tone="positive" variant="caption">
                {es.pockets.carryOverBadge(formatMoney(carryOverCents))}
              </Text>
            </View>
          ) : null}
        </View>
      </View>
    </Card>
  );
}
