import { FlashList } from '@shopify/flash-list';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Pencil, Plus } from 'lucide-react-native';
import { useCallback } from 'react';
import { Alert, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PocketIcon } from '@/components/pockets';
import { TransactionRow } from '@/components/transactions';
import {
  AmbientBackground,
  Button,
  Card,
  HeroAmount,
  ProgressBar,
  SpringPressable,
  Text,
} from '@/components/ui';
import { cents } from '@/domain/money';
import type { Transaction } from '@/domain/types';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useFormatMoney } from '@/hooks/useCurrency';
import { useArchivePocket, useDeletePocket } from '@/hooks/usePocketActions';
import { usePocketSummary } from '@/hooks/usePockets';
import { usePaginatedPocketTransactions } from '@/hooks/useTransactions';
import { es } from '@/i18n/es';
import { triggerHaptic } from '@/lib/haptics';
import { COLORS } from '@/lib/theme';

export default function PocketDetailScreen() {
  const router = useRouter();
  const { isDark } = useAppTheme();
  const formatMoney = useFormatMoney();
  const params = useLocalSearchParams<{ id?: string }>();
  const pocketId = typeof params.id === 'string' ? params.id : undefined;

  const summary = usePocketSummary(pocketId);
  const { transactions, hasMore, loadMore } = usePaginatedPocketTransactions(pocketId);
  const archiveAction = useArchivePocket();
  const deleteAction = useDeletePocket();

  const renderTransactionItem = useCallback(
    ({ item, index }: { item: Transaction; index: number }) => (
      <View className="border-x border-ink/10 bg-white/90 dark:border-white/15 dark:bg-surface/65">
        {index > 0 ? <View className="ml-[68px] h-px bg-ink/10 dark:bg-white/10" /> : null}
        <TransactionRow
          currentPocketId={pocketId}
          onPress={(transactionId) =>
            router.push({ pathname: '/expense/new', params: { id: transactionId } })
          }
          transaction={item}
        />
      </View>
    ),
    [pocketId, router],
  );

  if (!summary) {
    return (
      <View className="flex-1 bg-white dark:bg-ink">
        <AmbientBackground />
        <SafeAreaView className="flex-1 items-center justify-center px-6">
          <Text className="text-center" variant="title">
            {es.pockets.notFoundTitle}
          </Text>
          <Text className="mt-2 text-center" tone="muted" variant="body">
            {es.pockets.notFoundDescription}
          </Text>
          <View className="mt-6 w-full">
            <Button
              fullWidth
              label={es.pockets.backHomeAction}
              onPress={() => router.replace('/(tabs)')}
              variant="primary"
            />
          </View>
        </SafeAreaView>
      </View>
    );
  }

  const {
    pocket,
    spentCents,
    effectiveBudgetCents,
    remainingCents,
    progress,
    nearLimit,
    critical,
    exceeded,
  } = summary;
  const periodLabel =
    pocket.period === 'weekly'
      ? es.pockets.periodWeekly
      : pocket.period === 'biweekly'
        ? es.pockets.periodBiweekly
        : es.pockets.periodMonthly;

  const handleArchive = () => {
    Alert.alert(es.pockets.archiveConfirmTitle, es.pockets.archiveConfirmMessage, [
      { text: es.pockets.cancelAction, style: 'cancel' },
      {
        text: es.pockets.confirmArchive,
        onPress: async () => {
          const archived = await archiveAction.run(pocket.id);
          if (archived) {
            triggerHaptic('success');
            router.replace('/(tabs)');
          }
        },
      },
    ]);
  };

  const handleDelete = () => {
    Alert.alert(es.pockets.deleteConfirmTitle, es.pockets.deleteConfirmMessage, [
      { text: es.pockets.cancelAction, style: 'cancel' },
      {
        text: es.pockets.confirmDelete,
        style: 'destructive',
        onPress: async () => {
          const deleted = await deleteAction.run(pocket.id);
          if (deleted) {
            triggerHaptic('success');
            router.replace('/(tabs)');
          }
        },
      },
    ]);
  };

  return (
    <View className="flex-1 bg-white dark:bg-ink">
      <AmbientBackground />
      <SafeAreaView className="flex-1" edges={['top', 'bottom']}>
        <View className="flex-row items-center justify-between px-5 pb-3 pt-2">
          <SpringPressable
            accessibilityLabel={es.pockets.backA11y}
            accessibilityRole="button"
            className="h-10 w-10 items-center justify-center rounded-full border border-ink/10 bg-white/90 dark:border-white/15 dark:bg-surface/75"
            haptic="light"
            onPress={() => router.back()}
            scaleTo={0.92}
          >
            <ArrowLeft color={isDark ? COLORS.white : COLORS.ink} size={19} strokeWidth={2} />
          </SpringPressable>

          <Text className="mx-3 flex-1 text-center" numberOfLines={1} variant="subtitle">
            {pocket.name}
          </Text>

          <SpringPressable
            accessibilityLabel={es.pockets.editA11y}
            accessibilityRole="button"
            className="h-10 w-10 items-center justify-center rounded-full border border-ink/10 bg-white/90 dark:border-white/15 dark:bg-surface/75"
            haptic="light"
            onPress={() => router.push({ pathname: '/pocket/new', params: { id: pocket.id } })}
            scaleTo={0.92}
            testID="pocket-detail-edit-button"
          >
            <Pencil color={isDark ? COLORS.rose : COLORS.ink} size={17} strokeWidth={2} />
          </SpringPressable>
        </View>

        <FlashList
          contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 32 }}
          data={transactions}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={
            <Card className="items-center py-8" testID="transactions-empty-state" variant="glass">
              <Text className="text-center" tone="muted" variant="body">
                {es.pockets.detailHistoryEmpty}
              </Text>
            </Card>
          }
          ListFooterComponent={
            <View className="gap-3 pt-5">
              {hasMore ? (
                <Text className="text-center" tone="muted" variant="caption">
                  {es.history.loadingMore}
                </Text>
              ) : null}
              <Button
                fullWidth
                label={es.pockets.archiveAction}
                loading={archiveAction.isPending}
                onPress={handleArchive}
                variant="secondary"
              />
              <Button
                fullWidth
                label={es.pockets.deleteAction}
                loading={deleteAction.isPending}
                onPress={handleDelete}
                variant="danger"
              />
            </View>
          }
          ListHeaderComponent={
            <View className="gap-5 pb-3">
              <Card variant="hero">
                <View className="flex-row items-center gap-3">
                  <PocketIcon color={critical ? 'flame' : pocket.color} icon={pocket.icon} />
                  <View>
                    <Text className="text-white/80" tone="onPrimary" variant="label">
                      {exceeded ? es.pockets.detailExceededLabel : es.pockets.detailRemainingLabel}
                    </Text>
                    <Text className="text-white/70" tone="onPrimary" variant="caption">
                      {periodLabel}
                    </Text>
                  </View>
                </View>

                <HeroAmount
                  amountCents={exceeded ? cents(Math.abs(remainingCents)) : remainingCents}
                  className="mt-4"
                  onDark
                  tone={exceeded ? 'danger' : 'default'}
                />

                <View className="mt-4">
                  <ProgressBar
                    exceeded={critical}
                    progress={progress}
                    size="md"
                    trackTone="hero"
                    warning={nearLimit}
                  />
                </View>
              </Card>

              <View className="flex-row gap-3">
                <View className="flex-1">
                  <Card variant="glass">
                    <Text tone="muted" variant="caption">
                      {es.pockets.detailBudgetLabel}
                    </Text>
                    <Text className="mt-1" variant="amount">
                      {formatMoney(effectiveBudgetCents)}
                    </Text>
                  </Card>
                </View>
                <View className="flex-1">
                  <Card variant="glass">
                    <Text tone="muted" variant="caption">
                      {es.pockets.detailSpentLabel}
                    </Text>
                    <Text className="mt-1" tone={exceeded ? 'danger' : 'accent'} variant="amount">
                      {formatMoney(spentCents)}
                    </Text>
                  </Card>
                </View>
              </View>

              <Button
                fullWidth
                label={es.pockets.recordExpenseButton}
                leftIcon={
                  <Plus color={isDark ? COLORS.ink : COLORS.white} size={18} strokeWidth={2.3} />
                }
                onPress={() =>
                  router.push({ pathname: '/expense/new', params: { pocketId: pocket.id } })
                }
                size="lg"
                testID="pocket-detail-record-expense-button"
                variant="primary"
              />

              <Text tone="muted" variant="label">
                {es.pockets.detailHistoryTitle}
              </Text>
            </View>
          }
          onEndReached={hasMore ? loadMore : undefined}
          onEndReachedThreshold={0.5}
          renderItem={renderTransactionItem}
          showsVerticalScrollIndicator={false}
          testID="pocket-detail-flash-list"
        />
      </SafeAreaView>
    </View>
  );
}
