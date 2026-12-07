import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Pencil, Plus } from 'lucide-react-native';
import { Alert, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PocketIcon } from '@/components/pockets';
import { TransactionList } from '@/components/transactions';
import { Button, Card, ProgressBar, Text } from '@/components/ui';
import { cents, formatMoney } from '@/domain/money';
import { useArchivePocket, useDeletePocket } from '@/hooks/usePocketActions';
import { usePocketSummary } from '@/hooks/usePockets';
import { usePocketTransactions } from '@/hooks/useTransactions';
import { es } from '@/i18n/es';
import { COLORS } from '@/lib/theme';

export default function PocketDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const pocketId = typeof params.id === 'string' ? params.id : undefined;

  const summary = usePocketSummary(pocketId);
  const transactions = usePocketTransactions(pocketId);
  const archiveAction = useArchivePocket();
  const deleteAction = useDeletePocket();

  if (!summary) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-ink px-6">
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
    );
  }

  const { pocket, spentCents, remainingCents, progress, exceeded } = summary;
  const periodLabel =
    pocket.period === 'weekly' ? es.pockets.periodWeekly : es.pockets.periodMonthly;

  const handleArchive = () => {
    Alert.alert(es.pockets.archiveConfirmTitle, es.pockets.archiveConfirmMessage, [
      { text: es.pockets.cancelAction, style: 'cancel' },
      {
        text: es.pockets.confirmArchive,
        onPress: async () => {
          const archived = await archiveAction.run(pocket.id);
          if (archived) {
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
            router.replace('/(tabs)');
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-ink" edges={['top', 'bottom']}>
      <View className="flex-row items-center justify-between px-5 pb-3 pt-2">
        <Pressable
          accessibilityLabel={es.pockets.backA11y}
          accessibilityRole="button"
          className="h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-navy/70 active:bg-navy"
          onPress={() => router.back()}
        >
          <ArrowLeft color={COLORS.white} size={20} strokeWidth={2} />
        </Pressable>

        <Text className="mx-3 flex-1 text-center" numberOfLines={1} variant="subtitle">
          {pocket.name}
        </Text>

        <Pressable
          accessibilityLabel={es.pockets.editA11y}
          accessibilityRole="button"
          className="h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-navy/70 active:bg-navy"
          onPress={() => router.push({ pathname: '/pocket/new', params: { id: pocket.id } })}
          testID="pocket-detail-edit-button"
        >
          <Pencil color={COLORS.lime} size={18} strokeWidth={2} />
        </Pressable>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerClassName="gap-5 px-5 pb-8 pt-2"
        showsVerticalScrollIndicator={false}
      >
        <Card variant="hero">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-3">
              <PocketIcon color={exceeded ? 'coral' : pocket.color} icon={pocket.icon} />
              <View>
                <Text className="text-white/80" variant="label">
                  {exceeded ? es.pockets.detailExceededLabel : es.pockets.detailRemainingLabel}
                </Text>
                <Text className="text-white/70" variant="caption">
                  {periodLabel}
                </Text>
              </View>
            </View>
          </View>

          <Text className="mt-4" tone={exceeded ? 'danger' : 'onPrimary'} variant="hero">
            {formatMoney(exceeded ? cents(Math.abs(remainingCents)) : remainingCents)}
          </Text>

          <View className="mt-4">
            <ProgressBar exceeded={exceeded} progress={progress} size="md" trackTone="hero" />
          </View>
        </Card>

        <View className="flex-row gap-3">
          <View className="flex-1">
            <Card variant="glass">
              <Text tone="muted" variant="caption">
                {es.pockets.detailBudgetLabel}
              </Text>
              <Text className="mt-1" variant="amount">
                {formatMoney(pocket.budgetCents)}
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
          label={es.home.recordExpenseButton}
          leftIcon={<Plus color={COLORS.white} size={18} strokeWidth={2.2} />}
          onPress={() => router.push({ pathname: '/expense/new', params: { pocketId: pocket.id } })}
          size="lg"
          testID="pocket-detail-record-expense-button"
          variant="primary"
        />

        <View className="gap-3">
          <Text tone="muted" variant="label">
            {es.pockets.detailHistoryTitle}
          </Text>
          <TransactionList
            currentPocketId={pocket.id}
            onPressTransaction={(transactionId) =>
              router.push({ pathname: '/expense/new', params: { id: transactionId } })
            }
            transactions={transactions}
          />
        </View>

        <View className="gap-3 pt-2">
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
      </ScrollView>
    </SafeAreaView>
  );
}
