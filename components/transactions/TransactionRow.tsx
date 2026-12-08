import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, ChevronRight } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { Text } from '@/components/ui';
import { formatMoney } from '@/domain/money';
import type { Transaction } from '@/domain/types';
import { es } from '@/i18n/es';
import { formatRelativeDate } from '@/lib/date';
import { triggerHaptic } from '@/lib/haptics';
import { COLORS } from '@/lib/theme';

export interface TransactionRowProps {
  readonly transaction: Transaction;
  readonly currentPocketId?: string;
  readonly onPress?: (transactionId: string) => void;
  readonly testID?: string;
}

function getDefaultTitle(transaction: Transaction): string {
  switch (transaction.type) {
    case 'income':
      return es.expenses.defaultIncomeLabel;
    case 'transfer':
      return es.expenses.defaultTransferLabel;
    case 'expense':
    default:
      return es.expenses.defaultExpenseLabel;
  }
}

export function TransactionRow({
  transaction,
  currentPocketId,
  onPress,
  testID,
}: TransactionRowProps) {
  const isIncomingTransfer =
    transaction.type === 'transfer' &&
    currentPocketId !== undefined &&
    transaction.toPocketId === currentPocketId;
  const isPositive = transaction.type === 'income' || isIncomingTransfer;
  const isTransfer = transaction.type === 'transfer';

  const title = transaction.note ?? getDefaultTitle(transaction);
  const dateLabel = formatRelativeDate(transaction.occurredAt, es.dates);
  const signedAmount = `${isPositive ? '+' : '-'}${formatMoney(transaction.amountCents)}`;

  const iconBgClass = isPositive
    ? 'border-lime/25 bg-lime/15'
    : isTransfer
      ? 'border-royal/35 bg-royal/20'
      : 'border-coral/30 bg-coral/15';

  return (
    <Pressable
      accessibilityLabel={`${title}, ${signedAmount}, ${dateLabel}`}
      accessibilityRole={onPress ? 'button' : undefined}
      className="flex-row items-center gap-3 px-4 py-3.5 active:bg-white/[0.06]"
      disabled={!onPress}
      onPress={() => {
        if (!onPress) {
          return;
        }
        triggerHaptic('light');
        onPress(transaction.id);
      }}
      testID={testID ?? `transaction-row-${transaction.id}`}
    >
      <View className={`h-10 w-10 items-center justify-center rounded-xl border ${iconBgClass}`}>
        {isPositive ? (
          <ArrowDownLeft color={COLORS.lime} size={18} strokeWidth={2} />
        ) : isTransfer ? (
          <ArrowLeftRight color={COLORS.royal} size={18} strokeWidth={2} />
        ) : (
          <ArrowUpRight color={COLORS.coral} size={18} strokeWidth={2} />
        )}
      </View>

      <View className="min-w-0 flex-1">
        <Text numberOfLines={1} variant="subtitle">
          {title}
        </Text>
        <Text className="mt-0.5" tone="muted" variant="caption">
          {dateLabel}
        </Text>
      </View>

      <View className="flex-row items-center gap-1.5">
        <Text tone={isPositive ? 'accent' : 'default'} variant="amount">
          {signedAmount}
        </Text>
        {onPress ? <ChevronRight color={`${COLORS.white}55`} size={16} strokeWidth={2} /> : null}
      </View>
    </Pressable>
  );
}
