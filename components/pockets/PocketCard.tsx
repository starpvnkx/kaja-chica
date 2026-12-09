import { View } from 'react-native';

import { Card, ProgressBar, Text } from '@/components/ui';
import { ZERO_CENTS, cents, formatMoney } from '@/domain/money';
import type { PeriodType } from '@/domain/types';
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
  const {
    pocket,
    spentCents,
    carryOverCents,
    extraCents,
    effectiveBudgetCents,
    remainingCents,
    progress,
    nearLimit,
    exceeded,
  } = summary;
  const periodLabel = getPeriodLabel(pocket.period);

  const statusText = exceeded
    ? es.pockets.exceededBy(formatMoney(cents(Math.abs(remainingCents))))
    : nearLimit
      ? es.pockets.nearLimitRemaining(formatMoney(remainingCents))
      : es.pockets.remaining(formatMoney(remainingCents));

  const carryOverRatio =
    effectiveBudgetCents > ZERO_CENTS && carryOverCents > ZERO_CENTS
      ? carryOverCents / effectiveBudgetCents
      : 0;

  const iconColor = exceeded ? 'coral' : pocket.color;
  const statusTone = exceeded ? 'danger' : nearLimit ? 'warning' : 'accent';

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
            <Text tone={exceeded ? 'danger' : nearLimit ? 'warning' : 'default'} variant="amount">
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
          exceeded={exceeded}
          progress={progress}
          size="md"
          warning={nearLimit}
        />
        <View className="flex-row flex-wrap items-center justify-between gap-2">
          <Text tabular tone={statusTone} variant="caption">
            {statusText}
          </Text>
          <View className="flex-row flex-wrap items-center gap-1.5">
            {carryOverCents > ZERO_CENTS ? (
              <View className="rounded-full border border-emerald/40 bg-emerald/15 px-2 py-0.5">
                <Text tabular tone="positive" variant="caption">
                  {es.pockets.carryOverBadge(formatMoney(carryOverCents))}
                </Text>
              </View>
            ) : null}
            {extraCents > ZERO_CENTS ? (
              <View className="rounded-full border border-royal/30 bg-royal/15 px-2 py-0.5 dark:border-lime/30 dark:bg-lime/15">
                <Text tabular tone="accent" variant="caption">
                  {es.pockets.extraBadge(formatMoney(extraCents))}
                </Text>
              </View>
            ) : null}
          </View>
        </View>
      </View>
    </Card>
  );
}
