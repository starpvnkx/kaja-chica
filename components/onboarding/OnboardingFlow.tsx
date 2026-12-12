import { Check, Coins, ShieldCheck, Sparkles, Zap } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Animated, Easing, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PocketIconGlyph } from '@/components/pockets/PocketIcon';
import { AmbientBackground, BrandMark, Button, Card, SpringPressable, Text } from '@/components/ui';
import { type CurrencyCode, formatBaseMoney, toCents } from '@/domain/money';
import { useAppTheme } from '@/hooks/useAppTheme';
import { es } from '@/i18n/es';
import { triggerHaptic } from '@/lib/haptics';
import { getPocketColorHex } from '@/lib/pocketIcons';
import { COLORS } from '@/lib/theme';
import type { SuggestedPocketPreset } from '@/services/completeOnboarding';

export interface OnboardingFlowProps {
  readonly initialCurrency?: CurrencyCode;
  readonly isSubmitting?: boolean;
  readonly onComplete: (input: {
    readonly currencyCode: CurrencyCode;
    readonly selectedPresets: readonly SuggestedPocketPreset[];
  }) => void | Promise<void>;
}

const TOTAL_STEPS = 3;

export const SUGGESTED_POCKET_PRESETS: readonly SuggestedPocketPreset[] = [
  {
    id: 'food',
    name: es.onboarding.presetFood,
    icon: 'utensils',
    color: 'rose',
    budgetNioCents: toCents('4500'),
    period: 'monthly',
  },
  {
    id: 'transport',
    name: es.onboarding.presetTransport,
    icon: 'bus',
    color: 'white',
    budgetNioCents: toCents('1500'),
    period: 'monthly',
  },
  {
    id: 'fun',
    name: es.onboarding.presetFun,
    icon: 'sparkles',
    color: 'rose',
    budgetNioCents: toCents('2000'),
    period: 'monthly',
  },
  {
    id: 'savings',
    name: es.onboarding.presetSavings,
    icon: 'piggy-bank',
    color: 'volt',
    budgetNioCents: toCents('3000'),
    period: 'monthly',
  },
  {
    id: 'home',
    name: es.onboarding.presetHome,
    icon: 'home',
    color: 'ink',
    budgetNioCents: toCents('5000'),
    period: 'monthly',
  },
  {
    id: 'health',
    name: es.onboarding.presetHealth,
    icon: 'heart',
    color: 'volt',
    budgetNioCents: toCents('1500'),
    period: 'monthly',
  },
];

const DEFAULT_SELECTED_IDS = ['food', 'transport', 'fun', 'savings'] as const;

export function OnboardingFlow({
  initialCurrency = 'NIO',
  isSubmitting = false,
  onComplete,
}: OnboardingFlowProps) {
  const { isDark } = useAppTheme();
  const [step, setStep] = useState(1);
  const [currencyCode, setCurrencyCode] = useState<CurrencyCode>(initialCurrency);
  const [selectedIds, setSelectedIds] = useState<readonly string[]>(DEFAULT_SELECTED_IDS);
  const [transition] = useState(() => new Animated.Value(1));

  useEffect(() => {
    transition.setValue(0);
    Animated.timing(transition, {
      toValue: 1,
      duration: 240,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [step, transition]);

  const togglePreset = (id: string) => {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  };

  const handleFinish = (skipPockets: boolean) => {
    const selectedPresets = skipPockets
      ? []
      : SUGGESTED_POCKET_PRESETS.filter((preset) => selectedIds.includes(preset.id));
    void onComplete({
      currencyCode,
      selectedPresets,
    });
  };

  const animatedStyle = {
    opacity: transition,
    transform: [
      {
        translateY: transition.interpolate({
          inputRange: [0, 1],
          outputRange: [12, 0],
        }),
      },
    ],
  };

  return (
    <View className="flex-1 bg-white dark:bg-ink" testID="onboarding-flow">
      <AmbientBackground />
      <SafeAreaView className="flex-1" edges={['top', 'bottom']}>
        <View className="flex-row items-center justify-between px-5 pb-2 pt-3">
          <View className="flex-row items-center gap-2">
            <BrandMark size={26} />
            <View className="flex-row items-baseline">
              <Text className="text-xl font-bold tracking-tight" variant="title">
                {es.app.brandName}
              </Text>
              <Text className="text-xl font-bold" tone="accent" variant="title">
                {es.app.brandDot}
              </Text>
            </View>
          </View>

          <View className="flex-row items-center gap-1.5" testID="onboarding-step-dots">
            {[1, 2, 3].map((dot) => (
              <View
                className={`h-2 rounded-full ${
                  dot === step
                    ? 'w-6 bg-ink dark:bg-rose'
                    : dot < step
                      ? 'w-2 bg-ink/50 dark:bg-volt'
                      : 'w-2 bg-ink/15 dark:bg-white/20'
                }`}
                key={dot}
              />
            ))}
          </View>
        </View>

        <ScrollView
          className="flex-1"
          contentContainerClassName="flex-grow justify-between px-5 pb-6 pt-4"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View className="gap-5" style={animatedStyle}>
            <Text tone="muted" variant="label">
              {es.onboarding.stepIndicator(step, TOTAL_STEPS)}
            </Text>

            {step === 1 ? (
              <View className="gap-5" testID="onboarding-step-1">
                <View>
                  <Text variant="title">{es.app.tagline}</Text>
                  <Text className="mt-2" tone="muted" variant="body">
                    {es.onboarding.welcomeSubtitle}
                  </Text>
                </View>

                <View className="gap-3">
                  <Card className="flex-row items-start gap-3.5" variant="glass">
                    <View className="h-10 w-10 items-center justify-center rounded-xl bg-ink dark:border dark:border-volt/30 dark:bg-volt/15">
                      <ShieldCheck color={COLORS.volt} size={19} strokeWidth={2} />
                    </View>
                    <View className="flex-1">
                      <Text variant="subtitle">{es.onboarding.featurePrivateTitle}</Text>
                      <Text className="mt-0.5" tone="muted" variant="caption">
                        {es.onboarding.featurePrivateBody}
                      </Text>
                    </View>
                  </Card>

                  <Card className="flex-row items-start gap-3.5" variant="glass">
                    <View className="h-10 w-10 items-center justify-center rounded-xl border border-rose/30 bg-rose/15">
                      <Zap color={COLORS.rose} size={19} strokeWidth={2} />
                    </View>
                    <View className="flex-1">
                      <Text variant="subtitle">{es.onboarding.featureFastTitle}</Text>
                      <Text className="mt-0.5" tone="muted" variant="caption">
                        {es.onboarding.featureFastBody}
                      </Text>
                    </View>
                  </Card>

                  <Card className="flex-row items-start gap-3.5" variant="glass">
                    <View className="h-10 w-10 items-center justify-center rounded-xl border border-ink/15 bg-white dark:border-white/20 dark:bg-white/10">
                      <Sparkles
                        color={isDark ? COLORS.white : COLORS.ink}
                        size={19}
                        strokeWidth={2}
                      />
                    </View>
                    <View className="flex-1">
                      <Text variant="subtitle">{es.onboarding.featureSmartTitle}</Text>
                      <Text className="mt-0.5" tone="muted" variant="caption">
                        {es.onboarding.featureSmartBody}
                      </Text>
                    </View>
                  </Card>
                </View>
              </View>
            ) : null}

            {step === 2 ? (
              <View className="gap-5" testID="onboarding-step-2">
                <View>
                  <Text variant="title">{es.onboarding.currencyTitle}</Text>
                  <Text className="mt-2" tone="muted" variant="body">
                    {es.onboarding.currencySubtitle}
                  </Text>
                </View>

                <View className="gap-3">
                  {(
                    [
                      {
                        code: 'NIO' as const,
                        title: es.onboarding.currencyNioTitle,
                        subtitle: es.onboarding.currencyNioSubtitle,
                      },
                      {
                        code: 'USD' as const,
                        title: es.onboarding.currencyUsdTitle,
                        subtitle: es.onboarding.currencyUsdSubtitle,
                      },
                    ] as const
                  ).map((option) => {
                    const isSelected = currencyCode === option.code;
                    return (
                      <SpringPressable
                        accessibilityRole="button"
                        accessibilityState={{ selected: isSelected }}
                        className={`flex-row items-center gap-3.5 rounded-[22px] border p-4 ${
                          isSelected
                            ? 'border-ink bg-ink dark:border-rose dark:bg-surface'
                            : 'border-ink/10 bg-white/90 dark:border-white/15 dark:bg-surface/65'
                        }`}
                        haptic="selection"
                        key={option.code}
                        onPress={() => setCurrencyCode(option.code)}
                        scaleTo={0.97}
                        testID={`onboarding-currency-${option.code}`}
                      >
                        <View
                          className={`h-11 w-11 items-center justify-center rounded-2xl ${
                            isSelected
                              ? 'bg-rose'
                              : 'border border-ink/10 bg-ink/5 dark:border-white/15 dark:bg-white/10'
                          }`}
                        >
                          <Coins
                            color={isSelected ? COLORS.white : isDark ? COLORS.white : COLORS.ink}
                            size={20}
                            strokeWidth={2}
                          />
                        </View>
                        <View className="flex-1">
                          <Text
                            tone={isSelected && !isDark ? 'onPrimary' : 'default'}
                            variant="subtitle"
                          >
                            {option.title}
                          </Text>
                          <Text
                            className={`mt-0.5 ${isSelected && !isDark ? 'text-white/75' : ''}`}
                            tone={isSelected && !isDark ? 'onPrimary' : 'muted'}
                            variant="caption"
                          >
                            {option.subtitle}
                          </Text>
                        </View>
                        {isSelected ? (
                          <View className="h-6 w-6 items-center justify-center rounded-full bg-volt">
                            <Check color={COLORS.ink} size={14} strokeWidth={3} />
                          </View>
                        ) : null}
                      </SpringPressable>
                    );
                  })}
                </View>
              </View>
            ) : null}

            {step === 3 ? (
              <View className="gap-5" testID="onboarding-step-3">
                <View>
                  <Text variant="title">{es.onboarding.pocketsTitle}</Text>
                  <Text className="mt-2" tone="muted" variant="body">
                    {es.onboarding.pocketsSubtitle}
                  </Text>
                </View>

                <View className="gap-2.5">
                  {SUGGESTED_POCKET_PRESETS.map((preset) => {
                    const isSelected = selectedIds.includes(preset.id);
                    const iconColor = isSelected
                      ? COLORS.volt
                      : isDark
                        ? getPocketColorHex(preset.color)
                        : COLORS.ink;

                    return (
                      <SpringPressable
                        accessibilityRole="button"
                        accessibilityState={{ selected: isSelected }}
                        className={`flex-row items-center gap-3.5 rounded-[20px] border px-4 py-3.5 ${
                          isSelected
                            ? 'border-ink bg-white dark:border-rose/70 dark:bg-surface'
                            : 'border-ink/10 bg-white/70 opacity-70 dark:border-white/10 dark:bg-surface/45'
                        }`}
                        haptic="selection"
                        key={preset.id}
                        onPress={() => togglePreset(preset.id)}
                        scaleTo={0.98}
                        testID={`onboarding-preset-${preset.id}`}
                      >
                        <View
                          className={`h-10 w-10 items-center justify-center rounded-xl ${
                            isSelected
                              ? 'bg-ink dark:border dark:border-volt/30 dark:bg-volt/15'
                              : 'bg-ink/5 dark:bg-white/10'
                          }`}
                        >
                          <PocketIconGlyph color={iconColor} icon={preset.icon} size={18} />
                        </View>

                        <View className="flex-1">
                          <Text variant="subtitle">{preset.name}</Text>
                          <Text tone="muted" variant="caption">
                            {`${formatBaseMoney(preset.budgetNioCents, currencyCode)} · ${es.pockets.periodMonthly}`}
                          </Text>
                        </View>

                        <View
                          className={`h-6 w-6 items-center justify-center rounded-full border ${
                            isSelected
                              ? 'border-ink bg-ink dark:border-volt dark:bg-volt'
                              : 'border-ink/20 dark:border-white/25'
                          }`}
                        >
                          {isSelected ? (
                            <Check
                              color={isDark ? COLORS.ink : COLORS.white}
                              size={14}
                              strokeWidth={3}
                            />
                          ) : null}
                        </View>
                      </SpringPressable>
                    );
                  })}
                </View>
              </View>
            ) : null}
          </Animated.View>

          <View className="mt-8 gap-2.5">
            {step < TOTAL_STEPS ? (
              <Button
                fullWidth
                label={es.onboarding.nextAction}
                onPress={() => {
                  triggerHaptic('selection');
                  setStep((current) => current + 1);
                }}
                size="lg"
                testID="onboarding-next-button"
                variant="primary"
              />
            ) : (
              <>
                <Button
                  fullWidth
                  label={es.onboarding.finishAction(selectedIds.length)}
                  loading={isSubmitting}
                  onPress={() => handleFinish(false)}
                  size="lg"
                  testID="onboarding-finish-button"
                  variant="primary"
                />
                <Button
                  disabled={isSubmitting}
                  fullWidth
                  label={es.onboarding.skipPocketsAction}
                  onPress={() => handleFinish(true)}
                  testID="onboarding-skip-pockets-button"
                  variant="ghost"
                />
              </>
            )}

            {step > 1 ? (
              <Button
                disabled={isSubmitting}
                fullWidth
                label={es.onboarding.backAction}
                onPress={() => {
                  triggerHaptic('light');
                  setStep((current) => current - 1);
                }}
                testID="onboarding-back-button"
                variant="secondary"
              />
            ) : null}
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
