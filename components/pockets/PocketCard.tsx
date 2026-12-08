import { View } from 'react-native';

import { Card, ProgressBar, Text } from '@/components/ui';
import { cents, formatMoney } from '@/domain/money';
import type { PocketSummary } from '@/hooks/usePockets';
import { es } from '@/i18n/es';

import { PocketIcon } from './PocketIcon';

export interface PocketCardProps {
  readonly summary: PocketSummary;
  readonly onPress?: (pocketId: string) => void;
  readonly testID?: string;
}

export function PocketCard({ summary, onPress, testID }: PocketCardProps) {
  const { pocket, spentCents, effectiveBudgetCents, remainingCents, progress, exceeded } = summary;
  const periodLabel =
    pocket.period === 'weekly' ? es.pockets.periodWeekly : es.pockets.periodMonthly;

  const statusText = exceeded
    ? es.pockets.exceededBy(formatMoney(cents(Math.abs(remainingCents))))
    : es.pockets.remaining(formatMoney(remainingCents));

  return (
    <Card
      accessibilityLabel={`${pocket.name}, ${statusText}`}
      onPress={onPress ? () => onPress(pocket.id) : undefined}
      testID={testID ?? `pocket-card-${pocket.id}`}
      variant="glass"
    >
      <View className="flex-row items-center gap-3">
        <PocketIcon color={exceeded ? 'coral' : pocket.color} icon={pocket.icon} />
        <View className="min-w-0 flex-1">
          <View className="flex-row items-center justify-between gap-2">
            <Text className="shrink" numberOfLines={1} variant="subtitle">
              {pocket.name}
            </Text>
            <Text tone={exceeded ? 'danger' : 'default'} variant="amount">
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
          exceeded={exceeded}
          progress={progress}
          size="md"
        />
        <Text tabular tone={exceeded ? 'danger' : 'accent'} variant="caption">
          {statusText}
        </Text>
      </View>
    </Card>
  );
}
