import { useRouter } from 'expo-router';
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  ChevronRight,
  Wallet,
} from 'lucide-react-native';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  AmbientBackground,
  Card,
  HeroAmount,
  ProgressBar,
  SpringPressable,
  Text,
} from '@/components/ui';
import { ZERO_CENTS, cents, formatMoney } from '@/domain/money';
import { useMoneyCentral } from '@/hooks/useMoneyCentral';
import { usePockets } from '@/hooks/usePockets';
import { es } from '@/i18n/es';
import { formatShortDay } from '@/lib/date';
import { COLORS } from '@/lib/theme';

export default function HomeScreen() {
  const router = useRouter();
  const central = useMoneyCentral();
  const pockets = usePockets();

  const pocketNameById = new Map(pockets.map((p) => [p.id, p.name]));
  const isOverBudgeted = central.unallocatedCents < ZERO_CENTS;

  const exceededBannerText =
    central.exceededCount === 1
      ? es.home.exceededBannerSingular
      : es.home.exceededBannerPlural(central.exceededCount);

  return (
    <View className="flex-1 bg-white dark:bg-ink">
      <AmbientBackground />
      <SafeAreaView className="flex-1" edges={['top']}>
        <ScrollView
          className="flex-1"
          contentContainerClassName="gap-5 px-5 pb-28 pt-3"
          showsVerticalScrollIndicator={false}
        >
          <View className="flex-row items-center justify-between">
            <Text accessibilityRole="header" variant="title">
              {es.app.brandName}
              <Text tone="accent" variant="title">
                {es.app.brandDot}
              </Text>
            </Text>
          </View>

          <Card variant="hero">
            <Text className="text-white/80" tone="onPrimary" variant="label">
              {es.home.heroLabel}
            </Text>
            <HeroAmount
              amountCents={central.monthlyBalanceCents}
              className="mt-1.5"
              onDark
              tone={central.monthlyBalanceCents < ZERO_CENTS ? 'danger' : 'default'}
            />

            <View className="mt-4 flex-row gap-3 border-t border-white/15 pt-3.5">
              <View className="flex-1">
                <Text className="text-white/70" variant="caption">
                  {es.home.heroIncomeLabel}
                </Text>
                <Text className="mt-0.5 text-lime" tabular variant="subtitle">
                  {`+${formatMoney(central.monthlyIncomeCents)}`}
                </Text>
              </View>
              <View className="flex-1">
                <Text className="text-white/70" variant="caption">
                  {es.home.heroExpenseLabel}
                </Text>
                <Text className="mt-0.5" tabular tone="onPrimary" variant="subtitle">
                  {`-${formatMoney(central.monthlyExpenseCents)}`}
                </Text>
              </View>
            </View>

            <View className="mt-4 gap-1.5">
              <Text className="text-white/75" tabular tone="onPrimary" variant="caption">
                {es.home.heroBudgetUsage(
                  formatMoney(central.totalSpentCents),
                  formatMoney(central.totalBudgetCents),
                )}
              </Text>
              <ProgressBar
                exceeded={central.totalExceeded}
                progress={central.totalProgress}
                size="md"
                trackTone="hero"
                warning={central.totalNearLimit}
              />
            </View>
          </Card>

          <Card
            className="gap-3"
            onPress={() => router.push('/(tabs)/pockets')}
            testID="home-allocation-card"
            variant="glass"
          >
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-2">
                <Wallet color={COLORS.royal} size={17} strokeWidth={2} />
                <Text variant="subtitle">{es.home.allocationTitle}</Text>
              </View>
              <View className="flex-row items-center gap-1">
                <Text tone="accent" variant="caption">
                  {es.home.viewPocketsAction}
                </Text>
                <ChevronRight color={COLORS.royal} size={15} strokeWidth={2} />
              </View>
            </View>

            <View className="flex-row gap-3">
              <View className="flex-1 rounded-2xl border border-ink/10 bg-white/70 p-3 dark:border-white/10 dark:bg-ink/40">
                <Text tone="muted" variant="caption">
                  {es.home.reservedLabel}
                </Text>
                <Text className="mt-1" tabular variant="amount">
                  {formatMoney(central.totalBudgetCents)}
                </Text>
              </View>
              <View className="flex-1 rounded-2xl border border-ink/10 bg-white/70 p-3 dark:border-white/10 dark:bg-ink/40">
                <Text tone={isOverBudgeted ? 'danger' : 'muted'} variant="caption">
                  {isOverBudgeted ? es.home.overBudgetedLabel : es.home.unallocatedLabel}
                </Text>
                <Text
                  className="mt-1"
                  tabular
                  tone={isOverBudgeted ? 'danger' : 'positive'}
                  variant="amount"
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
              className="flex-row items-center gap-3 rounded-[20px] border border-coral/35 bg-coral/15 px-4 py-3.5"
              haptic="light"
              onPress={() => router.push('/(tabs)/pockets')}
              scaleTo={0.98}
            >
              <AlertTriangle color={COLORS.coral} size={18} strokeWidth={2} />
              <Text className="flex-1" tone="danger" variant="caption">
                {exceededBannerText}
              </Text>
              <ChevronRight color={COLORS.coral} size={16} strokeWidth={2} />
            </SpringPressable>
          ) : null}

          <View className="gap-3">
            <Text tone="muted" variant="label">
              {es.home.recentTitle}
            </Text>

            {central.recentTransactions.length === 0 ? (
              <Card className="items-center py-8" variant="glass">
                <Text variant="subtitle">{es.home.recentEmptyTitle}</Text>
                <Text className="mt-1.5 text-center" tone="muted" variant="caption">
                  {es.home.recentEmptyDescription}
                </Text>
              </Card>
            ) : (
              <View className="gap-2.5">
                {central.recentTransactions.map((tx) => {
                  const isIncome = tx.type === 'income';
                  const categoryLabel = tx.pocketId
                    ? (pocketNameById.get(tx.pocketId) ?? es.home.generalLabel)
                    : es.home.generalLabel;
                  const title =
                    tx.note ??
                    (isIncome ? es.expenses.defaultIncomeLabel : es.expenses.defaultExpenseLabel);

                  return (
                    <Card
                      className="py-3"
                      key={tx.id}
                      onPress={
                        tx.pocketId
                          ? () =>
                              router.push({
                                pathname: '/pocket/[id]',
                                params: { id: tx.pocketId as string },
                              })
                          : undefined
                      }
                      variant="glass"
                    >
                      <View className="flex-row items-center gap-3">
                        <View
                          className={`h-10 w-10 items-center justify-center rounded-xl border ${isIncome ? 'border-emerald/40 bg-emerald/15' : 'border-coral/30 bg-coral/15'}`}
                        >
                          {isIncome ? (
                            <ArrowDownLeft color={COLORS.emerald} size={18} strokeWidth={2} />
                          ) : (
                            <ArrowUpRight color={COLORS.coral} size={18} strokeWidth={2} />
                          )}
                        </View>
                        <View className="min-w-0 flex-1">
                          <Text numberOfLines={1} variant="subtitle">
                            {title}
                          </Text>
                          <Text numberOfLines={1} tone="muted" variant="caption">
                            {`${categoryLabel} · ${formatShortDay(tx.occurredAt, es.dates)}`}
                          </Text>
                        </View>
                        <Text tabular tone={isIncome ? 'positive' : 'default'} variant="amount">
                          {`${isIncome ? '+' : '-'}${formatMoney(tx.amountCents)}`}
                        </Text>
                      </View>
                    </Card>
                  );
                })}
              </View>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
