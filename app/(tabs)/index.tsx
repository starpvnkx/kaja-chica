import { useRouter } from 'expo-router';
import { AlertTriangle, Plus } from 'lucide-react-native';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PocketList } from '@/components/pockets';
import {
  AmbientBackground,
  Button,
  Card,
  HeroAmount,
  ProgressBar,
  SpringPressable,
  Text,
} from '@/components/ui';
import { formatMoney } from '@/domain/money';
import { useAppTheme } from '@/hooks/useAppTheme';
import { usePocketSummaries } from '@/hooks/usePockets';
import { es } from '@/i18n/es';
import { COLORS } from '@/lib/theme';

export default function HomeScreen() {
  const router = useRouter();
  const { isDark } = useAppTheme();
  const {
    summaries,
    totalBudgetCents,
    totalSpentCents,
    totalRemainingCents,
    totalProgress,
    totalExceeded,
    exceededCount,
  } = usePocketSummaries();

  const handleOpenNewPocket = () => {
    router.push('/pocket/new');
  };

  const handleOpenNewExpense = () => {
    router.push('/expense/new');
  };

  const handleOpenPocket = (id: string) => {
    router.push({ pathname: '/pocket/[id]', params: { id } });
  };

  const exceededBannerText =
    exceededCount === 1
      ? es.home.exceededBannerSingular
      : es.home.exceededBannerPlural(exceededCount);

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
            <SpringPressable
              accessibilityLabel={es.home.addPocketA11y}
              accessibilityRole="button"
              className="h-11 w-11 items-center justify-center rounded-full border border-ink/10 bg-white/90 dark:border-white/20 dark:bg-navy/75"
              haptic="light"
              onPress={handleOpenNewPocket}
              scaleTo={0.92}
              testID="home-add-pocket-button"
            >
              <Plus color={isDark ? COLORS.lime : COLORS.royal} size={20} strokeWidth={2.2} />
            </SpringPressable>
          </View>

          <Card variant="hero">
            <Text className="text-white/80" tone="onPrimary" variant="label">
              {es.home.heroLabel}
            </Text>
            <HeroAmount
              amountCents={totalRemainingCents}
              className="mt-1.5"
              onDark
              tone={totalExceeded ? 'danger' : 'default'}
            />
            <Text className="mt-1 text-white/75" tabular tone="onPrimary" variant="caption">
              {es.home.heroSpentOf(formatMoney(totalSpentCents), formatMoney(totalBudgetCents))}
            </Text>
            <View className="mt-4">
              <ProgressBar
                exceeded={totalExceeded}
                progress={totalProgress}
                size="md"
                trackTone="hero"
              />
            </View>
          </Card>

          {exceededCount > 0 ? (
            <View className="flex-row items-center gap-3 rounded-[20px] border border-coral/35 bg-coral/15 px-4 py-3.5">
              <AlertTriangle color={COLORS.coral} size={18} strokeWidth={2} />
              <Text className="flex-1" tone="danger" variant="caption">
                {exceededBannerText}
              </Text>
            </View>
          ) : null}

          <View className="gap-3">
            <View className="flex-row items-center justify-between">
              <Text tone="muted" variant="label">
                {es.home.pocketsSectionTitle}
              </Text>
              {summaries.length > 0 ? (
                <View className="rounded-full border border-ink/10 bg-white/90 px-2.5 py-0.5 dark:border-white/15 dark:bg-navy/70">
                  <Text tabular tone="accent" variant="caption">
                    {summaries.length}
                  </Text>
                </View>
              ) : null}
            </View>

            <PocketList
              onPressCreate={handleOpenNewPocket}
              onPressPocket={handleOpenPocket}
              summaries={summaries}
            />
          </View>

          {summaries.length > 0 ? (
            <Button
              fullWidth
              label={es.home.recordExpenseButton}
              leftIcon={<Plus color={COLORS.white} size={18} strokeWidth={2.2} />}
              onPress={handleOpenNewExpense}
              size="lg"
              testID="home-record-expense-button"
              variant="primary"
            />
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
