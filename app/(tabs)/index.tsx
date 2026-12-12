import { useRouter } from 'expo-router';
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  ChevronRight,
  Wallet,
} from 'lucide-react-native';
import { FlatList, Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  AmbientBackground,
  BrandMark,
  Card,
  HeroAmount,
  ProgressBar,
  SpringPressable,
  Text,
} from '@/components/ui';
import { ZERO_CENTS, cents } from '@/domain/money';
import type { Transaction } from '@/domain/types';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useFormatMoney } from '@/hooks/useCurrency';
import { useMoneyCentral } from '@/hooks/useMoneyCentral';
import { usePockets } from '@/hooks/usePockets';
import { es } from '@/i18n/es';
import { formatShortDay } from '@/lib/date';
import { COLORS } from '@/lib/theme';

export default function HomeScreen() {
  const router = useRouter();
  const { isDark } = useAppTheme();
  const formatMoney = useFormatMoney();
  const central = useMoneyCentral();
  const pockets = usePockets();

  const pocketNameById = new Map(pockets.map((p) => [p.id, p.name]));
  const isOverBudgeted = central.unallocatedCents < ZERO_CENTS;

  const exceededBannerText =
    central.exceededCount === 1
      ? es.home.exceededBannerSingular
      : es.home.exceededBannerPlural(central.exceededCount);

  const renderTransactionItem = ({
    item: tx,
    index,
  }: {
    readonly item: Transaction;
    readonly index: number;
  }) => {
    const isIncome = tx.type === 'income';
    const categoryLabel = tx.pocketId
      ? (pocketNameById.get(tx.pocketId) ?? es.home.generalLabel)
      : es.home.generalLabel;
    const title =
      tx.note ?? (isIncome ? es.expenses.defaultIncomeLabel : es.expenses.defaultExpenseLabel);
    const isLast = index === central.recentTransactions.length - 1;

    return (
      <Pressable
        className={`flex-row items-center gap-3 py-3 active:opacity-70 ${isLast ? '' : 'border-b border-ink/10 dark:border-white/10'}`}
        disabled={!tx.pocketId}
        onPress={
          tx.pocketId
            ? () =>
                router.push({
                  pathname: '/pocket/[id]',
                  params: { id: tx.pocketId as string },
                })
            : undefined
        }
      >
        <View
          className={`h-8 w-8 items-center justify-center rounded-full ${isIncome ? 'bg-ink dark:bg-volt/15' : 'bg-ink/5 dark:bg-white/10'}`}
        >
          {isIncome ? (
            <ArrowDownLeft color={COLORS.volt} size={15} strokeWidth={2.3} />
          ) : (
            <ArrowUpRight color={isDark ? COLORS.white : COLORS.ink} size={15} strokeWidth={2.2} />
          )}
        </View>
        <View className="min-w-0 flex-1">
          <Text numberOfLines={1} variant="body">
            {title}
          </Text>
          <Text numberOfLines={1} tone="muted" variant="caption">
            {`${categoryLabel} · ${formatShortDay(tx.occurredAt, es.dates)}`}
          </Text>
        </View>
        <Text tabular tone={isIncome ? 'positive' : 'default'} variant="amount">
          {`${isIncome ? '+' : '-'}${formatMoney(tx.amountCents)}`}
        </Text>
      </Pressable>
    );
  };

  return (
    <View className="flex-1 bg-white dark:bg-ink">
      <AmbientBackground />
      <SafeAreaView className="flex-1" edges={['top']}>
        <View className="flex-1 gap-3.5 px-5 pt-3">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-2">
              <BrandMark size={28} testID="home-brand-mark" />
              <Text accessibilityRole="header" variant="title">
                {es.app.brandName}
                <Text className="text-rose" variant="title">
                  {es.app.brandDot}
                </Text>
              </Text>
            </View>
          </View>

          <Card variant="hero">
            <Text className="text-white/80" tone="onPrimary" variant="label">
              {es.home.heroLabel}
            </Text>
            <HeroAmount
              amountCents={central.monthlyBalanceCents}
              className="mt-1"
              onDark
              tone={central.monthlyBalanceCents < ZERO_CENTS ? 'danger' : 'default'}
            />

            <View className="mt-3 flex-row gap-2.5">
              <View className="flex-1 rounded-2xl bg-white/15 px-3 py-2">
                <Text className="text-white/75" variant="caption">
                  {es.home.heroIncomeLabel}
                </Text>
                <Text className="mt-0.5 text-volt" tabular variant="subtitle">
                  {`+${formatMoney(central.monthlyIncomeCents)}`}
                </Text>
              </View>
              <View className="flex-1 rounded-2xl bg-white/15 px-3 py-2">
                <Text className="text-white/75" variant="caption">
                  {es.home.heroExpenseLabel}
                </Text>
                <Text className="mt-0.5" tabular tone="onPrimary" variant="subtitle">
                  {`-${formatMoney(central.monthlyExpenseCents)}`}
                </Text>
              </View>
            </View>

            <View className="mt-3 gap-1.5">
              <Text className="text-white/75" tabular tone="onPrimary" variant="caption">
                {es.home.heroBudgetUsage(
                  formatMoney(central.totalSpentCents),
                  formatMoney(central.totalBudgetCents),
                )}
              </Text>
              <ProgressBar
                exceeded={central.totalCritical}
                progress={central.totalProgress}
                size="md"
                trackTone="hero"
                warning={central.totalNearLimit}
              />
            </View>
          </Card>

          <View className="flex-row gap-2.5">
            <View className="flex-1">
              <SpringPressable
                accessibilityRole="button"
                className="flex-row items-center justify-center gap-1.5 rounded-full border border-ink/10 bg-white/95 py-2.5 dark:border-white/10 dark:bg-surface"
                haptic="light"
                onPress={() => router.push('/expense/new')}
                scaleTo={0.96}
                testID="home-quick-expense"
              >
                <ArrowUpRight color={COLORS.rose} size={15} strokeWidth={2.2} />
                <Text variant="caption">{es.home.quickExpense}</Text>
              </SpringPressable>
            </View>
            <View className="flex-1">
              <SpringPressable
                accessibilityRole="button"
                className="flex-row items-center justify-center gap-1.5 rounded-full border border-ink/10 bg-white/95 py-2.5 dark:border-white/10 dark:bg-surface"
                haptic="light"
                onPress={() => router.push('/income/new')}
                scaleTo={0.96}
                testID="home-quick-income"
              >
                <View className="h-4 w-4 items-center justify-center rounded-full bg-ink dark:bg-volt/20">
                  <ArrowDownLeft color={COLORS.volt} size={11} strokeWidth={2.6} />
                </View>
                <Text variant="caption">{es.home.quickIncome}</Text>
              </SpringPressable>
            </View>
            <View className="flex-1">
              <SpringPressable
                accessibilityRole="button"
                className="flex-row items-center justify-center gap-1.5 rounded-full border border-ink/10 bg-white/95 py-2.5 dark:border-white/15 dark:bg-surface"
                haptic="light"
                onPress={() => router.push('/transfer/new')}
                scaleTo={0.96}
                testID="home-quick-transfer"
              >
                <ArrowLeftRight
                  color={isDark ? COLORS.white : COLORS.ink}
                  size={15}
                  strokeWidth={2.2}
                />
                <Text variant="caption">{es.home.quickTransfer}</Text>
              </SpringPressable>
            </View>
          </View>

          <Card
            className="gap-2"
            onPress={() => router.push('/(tabs)/pockets')}
            testID="home-allocation-card"
            variant="glass"
          >
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-2">
                <Wallet color={isDark ? COLORS.rose : COLORS.ink} size={16} strokeWidth={2} />
                <Text variant="subtitle">{es.home.allocationTitle}</Text>
              </View>
              <View className="flex-row items-center gap-1">
                <Text tone="accent" variant="caption">
                  {es.home.viewPocketsAction}
                </Text>
                <ChevronRight color={isDark ? COLORS.rose : COLORS.ink} size={15} strokeWidth={2} />
              </View>
            </View>

            <View className="flex-row gap-2.5">
              <View className="flex-1 rounded-xl border border-ink/10 bg-white/70 px-3 py-2 dark:border-white/10 dark:bg-ink/60">
                <Text tone="muted" variant="caption">
                  {es.home.reservedLabel}
                </Text>
                <Text className="mt-0.5" tabular variant="subtitle">
                  {formatMoney(central.totalBudgetCents)}
                </Text>
              </View>
              <View className="flex-1 rounded-xl border border-ink/10 bg-white/70 px-3 py-2 dark:border-white/10 dark:bg-ink/60">
                <Text tone={isOverBudgeted ? 'danger' : 'muted'} variant="caption">
                  {isOverBudgeted ? es.home.overBudgetedLabel : es.home.unallocatedLabel}
                </Text>
                <Text
                  className="mt-0.5"
                  tabular
                  tone={isOverBudgeted ? 'danger' : 'accent'}
                  variant="subtitle"
                >
                  {formatMoney(
                    isOverBudgeted
                      ? cents(Math.abs(central.unallocatedCents))
                      : central.unallocatedCents,
                  )}
                </Text>
              </View>
            </View>
          </Card>

          {central.exceededCount > 0 ? (
            <SpringPressable
              className="flex-row items-center gap-3 rounded-[18px] border border-flame/35 bg-flame/15 px-4 py-2.5"
              haptic="light"
              onPress={() => router.push('/(tabs)/pockets')}
              scaleTo={0.98}
            >
              <AlertTriangle color={COLORS.flame} size={16} strokeWidth={2} />
              <Text className="flex-1" tone="danger" variant="caption">
                {exceededBannerText}
              </Text>
              <ChevronRight color={COLORS.flame} size={15} strokeWidth={2} />
            </SpringPressable>
          ) : null}

          <View className="flex-1 gap-1.5">
            <View className="flex-row items-center justify-between">
              <Text tone="muted" variant="label">
                {es.home.recentTitle}
              </Text>
              <SpringPressable
                accessibilityRole="button"
                className="flex-row items-center gap-0.5 py-0.5"
                haptic="light"
                onPress={() => router.push('/history')}
                scaleTo={0.95}
                testID="home-view-history-button"
              >
                <Text tone="accent" variant="caption">
                  {es.home.viewHistoryAction}
                </Text>
                <ChevronRight color={COLORS.rose} size={14} strokeWidth={2.2} />
              </SpringPressable>
            </View>

            {central.recentTransactions.length === 0 ? (
              <View className="items-center py-6">
                <Text variant="subtitle">{es.home.recentEmptyTitle}</Text>
                <Text className="mt-1 text-center" tone="muted" variant="caption">
                  {es.home.recentEmptyDescription}
                </Text>
              </View>
            ) : (
              <FlatList
                className="flex-1"
                contentContainerStyle={{ paddingBottom: 108 }}
                data={central.recentTransactions}
                keyExtractor={(item) => item.id}
                renderItem={renderTransactionItem}
                showsVerticalScrollIndicator={false}
                testID="home-recent-list"
              />
            )}
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}
