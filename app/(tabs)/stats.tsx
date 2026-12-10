import { useRouter } from 'expo-router';
import { BarChart3, History, PiggyBank } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  DonutChart,
  type DonutChartItem,
  MonthlyTrendChart,
  PocketSpendingBars,
  type SpendingBarItem,
} from '@/components/charts';
import { AmbientBackground, Button, Card, SpringPressable, Text } from '@/components/ui';
import { ZERO_CENTS } from '@/domain/money';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useFormatMoney } from '@/hooks/useCurrency';
import { type StatsPeriodFilter, useStats } from '@/hooks/useStats';
import { es } from '@/i18n/es';
import { COLORS } from '@/lib/theme';

const PERIOD_OPTIONS: readonly { readonly id: StatsPeriodFilter; readonly label: string }[] = [
  { id: 'monthly', label: es.stats.periodMonth },
  { id: 'weekly', label: es.stats.periodWeek },
];

export default function StatsScreen() {
  const router = useRouter();
  const { isDark } = useAppTheme();
  const formatMoney = useFormatMoney();
  const [period, setPeriod] = useState<StatsPeriodFilter>('monthly');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedMonthKey, setSelectedMonthKey] = useState<string | null>(null);

  const {
    totalSpentCents,
    items,
    previousPeriod,
    monthlyTrend,
    sixMonthTotalCents,
    hasMonthlyTrendData,
  } = useStats(period);

  const handleSelectPeriod = (next: StatsPeriodFilter) => {
    setPeriod(next);
    setSelectedId(null);
  };

  const donutItems: readonly DonutChartItem[] = items.map((item) => ({
    id: item.id,
    label: item.pocketName ?? es.stats.generalCategory,
    amountCents: item.spentCents,
    share: item.share,
    sharePercent: item.sharePercent,
  }));

  const barItems: readonly SpendingBarItem[] = items.map((item) => ({
    id: item.id,
    label: item.pocketName ?? es.stats.generalCategory,
    icon: item.pocketIcon,
    amountCents: item.spentCents,
    share: item.share,
    sharePercent: item.sharePercent,
  }));

  const previousTitle =
    period === 'weekly' ? es.stats.previousWeekTitle : es.stats.previousMonthTitle;

  return (
    <View className="flex-1 bg-white dark:bg-ink">
      <AmbientBackground />
      <SafeAreaView className="flex-1" edges={['top']}>
        <ScrollView
          contentContainerClassName="gap-5 px-5 pb-32 pt-3"
          showsVerticalScrollIndicator={false}
        >
          <View className="flex-row items-center justify-between gap-3">
            <Text accessibilityRole="header" variant="title">
              {es.stats.title}
            </Text>
            <SpringPressable
              accessibilityRole="button"
              className="min-h-[38px] flex-row items-center gap-1.5 rounded-full border border-ink/15 bg-white/90 px-3.5 py-2 dark:border-white/15 dark:bg-surface/80"
              haptic="selection"
              onPress={() => router.push('/history')}
              scaleTo={0.95}
              testID="stats-history-button"
            >
              <History color={isDark ? COLORS.white : COLORS.ink} size={15} strokeWidth={2} />
              <Text variant="caption">{es.stats.viewHistoryAction}</Text>
            </SpringPressable>
          </View>

          <View className="flex-row rounded-full border border-ink/10 bg-ink/10 p-1 dark:border-white/15 dark:bg-surface/80">
            {PERIOD_OPTIONS.map((option) => {
              const isActive = period === option.id;
              return (
                <View className="flex-1" key={option.id}>
                  <SpringPressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: isActive }}
                    className={`min-h-[42px] w-full items-center justify-center rounded-full ${
                      isActive ? 'bg-ink dark:bg-rose' : 'bg-transparent'
                    }`}
                    haptic="selection"
                    onPress={() => handleSelectPeriod(option.id)}
                    scaleTo={0.96}
                    testID={`stats-period-${option.id}`}
                  >
                    <Text
                      tone={isActive ? (isDark ? 'onAccent' : 'onPrimary') : 'muted'}
                      variant="subtitle"
                    >
                      {option.label}
                    </Text>
                  </SpringPressable>
                </View>
              );
            })}
          </View>

          <Card className="gap-3.5" testID="stats-previous-period-card" variant="glass">
            <View className="flex-row items-center gap-2.5">
              <View className="h-9 w-9 items-center justify-center rounded-xl bg-ink dark:border dark:border-volt/30 dark:bg-volt/15">
                <PiggyBank color={COLORS.volt} size={18} strokeWidth={2} />
              </View>
              <View className="flex-1">
                <Text variant="subtitle">{previousTitle}</Text>
                <Text tone="muted" variant="caption">
                  {es.stats.previousSummaryHint}
                </Text>
              </View>
            </View>

            <View className="flex-row gap-3">
              <View className="flex-1 rounded-2xl border border-ink/10 bg-white/80 px-3.5 py-3 dark:border-white/10 dark:bg-ink/70">
                <Text tone="muted" variant="caption">
                  {es.stats.previousSpentLabel}
                </Text>
                <Text
                  className="mt-1 font-semibold"
                  style={{ fontVariant: ['tabular-nums'] }}
                  testID="stats-previous-spent"
                  variant="subtitle"
                >
                  {formatMoney(previousPeriod.spentCents)}
                </Text>
              </View>

              <View className="flex-1 rounded-2xl border border-ink bg-ink px-3.5 py-3 dark:border-volt/25 dark:bg-volt/10">
                <Text
                  className={isDark ? '' : 'text-white/70'}
                  tone={isDark ? 'muted' : 'onPrimary'}
                  variant="caption"
                >
                  {es.stats.previousSavedLabel}
                </Text>
                <Text
                  className="mt-1 font-semibold text-volt"
                  style={{ fontVariant: ['tabular-nums'] }}
                  testID="stats-previous-saved"
                  variant="subtitle"
                >
                  {formatMoney(previousPeriod.savedCents)}
                </Text>
              </View>
            </View>
          </Card>

          {totalSpentCents === ZERO_CENTS ? (
            <Card className="items-center py-8" testID="stats-empty-state" variant="glass">
              <View className="mb-3 h-12 w-12 items-center justify-center rounded-2xl border border-ink bg-ink dark:border-rose/25 dark:bg-rose/15">
                <BarChart3 color={COLORS.rose} size={22} strokeWidth={1.8} />
              </View>
              <Text className="text-center" variant="subtitle">
                {es.stats.emptyTitle}
              </Text>
              <Text className="mt-1.5 text-center" tone="muted" variant="caption">
                {es.stats.emptyDescription}
              </Text>
              <View className="mt-5 w-full">
                <Button
                  fullWidth
                  label={es.stats.emptyAction}
                  onPress={() => router.push('/expense/new')}
                  testID="stats-empty-action"
                  variant="primary"
                />
              </View>
            </Card>
          ) : (
            <>
              <Card className="items-center gap-3 py-5" variant="glass">
                <DonutChart
                  items={donutItems}
                  onSelect={setSelectedId}
                  selectedId={selectedId}
                  totalCents={totalSpentCents}
                />
                <Text className="text-center" tone="muted" variant="caption">
                  {es.stats.tapHint}
                </Text>
              </Card>

              <View className="gap-3">
                <Text tone="muted" variant="label">
                  {es.stats.byPocketTitle}
                </Text>
                <PocketSpendingBars
                  items={barItems}
                  onSelect={setSelectedId}
                  selectedId={selectedId}
                />
              </View>
            </>
          )}

          {hasMonthlyTrendData ? (
            <View className="gap-3">
              <View>
                <Text tone="muted" variant="label">
                  {es.stats.monthlyTrendTitle}
                </Text>
                <Text className="mt-0.5" tone="muted" variant="caption">
                  {es.stats.monthlyTrendSubtitle}
                </Text>
              </View>
              <Card variant="glass">
                <MonthlyTrendChart
                  items={monthlyTrend}
                  onSelectMonth={setSelectedMonthKey}
                  selectedMonthKey={selectedMonthKey}
                  totalCents={sixMonthTotalCents}
                />
              </Card>
            </View>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
