import { useRouter } from 'expo-router';
import { AlertTriangle, ArrowLeftRight, PiggyBank, Plus } from 'lucide-react-native';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PocketList } from '@/components/pockets';
import {
  AmbientBackground,
  Card,
  HeroAmount,
  ProgressBar,
  SpringPressable,
  Text,
} from '@/components/ui';
import { ZERO_CENTS, formatMoney } from '@/domain/money';
import { useAppTheme } from '@/hooks/useAppTheme';
import { usePocketSummaries } from '@/hooks/usePockets';
import { es } from '@/i18n/es';
import { COLORS } from '@/lib/theme';

export default function PocketsScreen() {
  const router = useRouter();
  const { isDark } = useAppTheme();
  const accentIconColor = isDark ? COLORS.sunglow : COLORS.ink;
  const {
    summaries,
    totalBudgetCents,
    totalSpentCents,
    totalSavedFromPreviousCents,
    totalRemainingCents,
    totalProgress,
    totalNearLimit,
    totalCritical,
    totalExceeded,
    exceededCount,
    nearLimitCount,
  } = usePocketSummaries();

  const handleOpenNewPocket = () => {
    router.push('/pocket/new');
  };

  const handleOpenPocket = (id: string) => {
    router.push({ pathname: '/pocket/[id]', params: { id } });
  };

  const exceededBannerText =
    exceededCount === 1
      ? es.home.exceededBannerSingular
      : es.home.exceededBannerPlural(exceededCount);

  const nearLimitBannerText =
    nearLimitCount === 1
      ? es.home.nearLimitBannerSingular
      : es.home.nearLimitBannerPlural(nearLimitCount);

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
              {es.pockets.screenTitle}
            </Text>
            <View className="flex-row items-center gap-2">
              {summaries.length >= 2 ? (
                <SpringPressable
                  accessibilityLabel={es.pockets.transferA11y}
                  accessibilityRole="button"
                  className="flex-row items-center gap-1.5 rounded-full border border-ink/10 bg-white/90 px-3 py-2 dark:border-white/15 dark:bg-surface/75"
                  haptic="light"
                  onPress={() => router.push('/transfer/new')}
                  scaleTo={0.94}
                  testID="pockets-transfer-button"
                >
                  <ArrowLeftRight color={accentIconColor} size={15} strokeWidth={2.2} />
                  <Text tone="accent" variant="caption">
                    {es.pockets.transferAction}
                  </Text>
                </SpringPressable>
              ) : null}
              <SpringPressable
                accessibilityLabel={es.pockets.addPocketA11y}
                accessibilityRole="button"
                className="flex-row items-center gap-1.5 rounded-full border border-ink bg-ink px-3.5 py-2 dark:border-white dark:bg-white"
                haptic="light"
                onPress={handleOpenNewPocket}
                scaleTo={0.94}
                testID="pockets-add-button"
              >
                <Plus color={isDark ? COLORS.ink : COLORS.sunglow} size={16} strokeWidth={2.4} />
                <Text tone={isDark ? 'onAccent' : 'onPrimary'} variant="caption">
                  {es.pockets.addPocketButton}
                </Text>
              </SpringPressable>
            </View>
          </View>

          <Card variant="hero">
            <Text className="text-white/80" tone="onPrimary" variant="label">
              {es.pockets.heroLabel}
            </Text>
            <HeroAmount
              amountCents={totalRemainingCents}
              className="mt-1.5"
              onDark
              tone={totalExceeded ? 'danger' : 'default'}
            />
            <Text className="mt-1 text-white/75" tabular tone="onPrimary" variant="caption">
              {es.pockets.heroSpentOf(formatMoney(totalSpentCents), formatMoney(totalBudgetCents))}
            </Text>
            <View className="mt-4">
              <ProgressBar
                exceeded={totalCritical}
                progress={totalProgress}
                size="md"
                trackTone="hero"
                warning={totalNearLimit}
              />
            </View>
          </Card>

          {exceededCount > 0 ? (
            <View className="flex-row items-center gap-3 rounded-[20px] border border-scarlet/35 bg-scarlet/15 px-4 py-3.5">
              <AlertTriangle color={COLORS.scarlet} size={18} strokeWidth={2} />
              <Text className="flex-1" tone="danger" variant="caption">
                {exceededBannerText}
              </Text>
            </View>
          ) : null}

          {nearLimitCount > 0 ? (
            <View className="flex-row items-center gap-3 rounded-[20px] border border-beer/40 bg-beer/15 px-4 py-3.5">
              <AlertTriangle color={COLORS.beer} size={18} strokeWidth={2} />
              <Text className="flex-1" tone="warning" variant="caption">
                {nearLimitBannerText}
              </Text>
            </View>
          ) : null}

          {totalSavedFromPreviousCents > ZERO_CENTS ? (
            <View className="flex-row items-center gap-3 rounded-[20px] border border-mint/40 bg-mint/15 px-4 py-3.5">
              <PiggyBank color={COLORS.mint} size={18} strokeWidth={2} />
              <Text className="flex-1" tabular tone="positive" variant="caption">
                {es.pockets.previousSavedBanner(formatMoney(totalSavedFromPreviousCents))}
              </Text>
            </View>
          ) : null}

          <View className="gap-3">
            <View className="flex-row items-center justify-between">
              <Text tone="muted" variant="label">
                {es.pockets.pocketsSectionTitle}
              </Text>
              {summaries.length > 0 ? (
                <View className="rounded-full border border-ink/10 bg-white/90 px-2.5 py-0.5 dark:border-white/15 dark:bg-surface/70">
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
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
