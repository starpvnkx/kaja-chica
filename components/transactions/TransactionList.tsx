import { View } from 'react-native';

import { Card, Text } from '@/components/ui';
import type { Transaction } from '@/domain/types';
import { es } from '@/i18n/es';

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
    <View className="gap-2.5" testID="transaction-list">
      {transactions.map((transaction) => (
        <TransactionRow
          currentPocketId={currentPocketId}
          key={transaction.id}
          onPress={onPressTransaction}
          transaction={transaction}
        />
      ))}
    </View>
  );
}
