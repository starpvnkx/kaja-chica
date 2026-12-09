import { View } from 'react-native';

import { Card, GlassBackdrop, Text } from '@/components/ui';
import type { Transaction } from '@/domain/types';
import { useAppTheme } from '@/hooks/useAppTheme';
import { es } from '@/i18n/es';
import { COLORS } from '@/lib/theme';

import { TransactionRow } from './TransactionRow';

export interface TransactionListProps {
  readonly transactions: readonly Transaction[];
  readonly currentPocketId?: string;
  readonly onPressTransaction: (transactionId: string) => void;
}

export function TransactionList({
  transactions,
  currentPocketId,
  onPressTransaction,
}: TransactionListProps) {
  const { isDark } = useAppTheme();

  if (transactions.length === 0) {
    return (
      <Card className="items-center py-8" testID="transactions-empty-state" variant="glass">
        <Text className="text-center" tone="muted" variant="body">
          {es.pockets.detailHistoryEmpty}
        </Text>
      </Card>
    );
  }

  return (
    <View
      className="relative overflow-hidden rounded-[22px] border border-ink/10 bg-white/90 dark:border-white/15 dark:bg-surface/60"
      style={
        !isDark
          ? {
              shadowColor: COLORS.ink,
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.06,
              shadowRadius: 12,
              elevation: 2,
            }
          : undefined
      }
      testID="transaction-list"
    >
      <GlassBackdrop intensity={28} />
      <View
        className="absolute inset-x-5 top-0 h-px bg-white dark:bg-white/20"
        pointerEvents="none"
      />

      {transactions.map((transaction, index) => (
        <View key={transaction.id}>
          {index > 0 ? <View className="ml-[68px] h-px bg-ink/10 dark:bg-white/10" /> : null}
          <TransactionRow
            currentPocketId={currentPocketId}
            onPress={onPressTransaction}
            transaction={transaction}
          />
        </View>
      ))}
    </View>
  );
}
