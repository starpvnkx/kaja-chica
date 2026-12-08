import { BlurView } from 'expo-blur';
import { StyleSheet, View } from 'react-native';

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
    <View
      className="relative overflow-hidden rounded-[22px] border border-white/15 bg-navy/60"
      testID="transaction-list"
    >
      <BlurView
        blurMethod="dimezisBlurView"
        intensity={28}
        style={StyleSheet.absoluteFill}
        tint="dark"
      />
      <View className="absolute inset-x-5 top-0 h-px bg-white/20" pointerEvents="none" />

      {transactions.map((transaction, index) => (
        <View key={transaction.id}>
          {index > 0 ? <View className="ml-[68px] h-px bg-white/10" /> : null}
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
