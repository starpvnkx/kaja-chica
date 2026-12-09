import { useRouter } from 'expo-router';
import { ArrowLeft, ChevronRight, Plus, SlidersHorizontal } from 'lucide-react-native';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AmbientBackground, Button, Card, SpringPressable, Text } from '@/components/ui';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useDistributionRules } from '@/hooks/useDistributionRules';
import { usePockets } from '@/hooks/usePockets';
import { es } from '@/i18n/es';
import { COLORS } from '@/lib/theme';

export default function DistributionRulesScreen() {
  const router = useRouter();
  const { isDark } = useAppTheme();
  const rules = useDistributionRules();
  const pockets = usePockets();

  const pocketNameById = new Map(pockets.map((p) => [p.id, p.name]));
  const chevronColor = isDark ? `${COLORS.white}66` : `${COLORS.ink}55`;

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
            {es.rules.screenTitle}
          </Text>

          <SpringPressable
            accessibilityLabel={es.rules.createButton}
            accessibilityRole="button"
            className="h-10 w-10 items-center justify-center rounded-full border border-ink/10 bg-white/90 dark:border-white/15 dark:bg-surface/75"
            haptic="light"
            onPress={() => router.push('/rules/new')}
            scaleTo={0.92}
            testID="rules-add-button"
          >
            <Plus color={isDark ? COLORS.sunglow : COLORS.blueberry} size={20} strokeWidth={2.2} />
          </SpringPressable>
        </View>

        <ScrollView
          className="flex-1"
          contentContainerClassName="gap-4 px-5 pb-8 pt-2"
          showsVerticalScrollIndicator={false}
        >
          {rules.length === 0 ? (
            <Card className="items-center py-8" variant="glass">
              <View className="mb-4 h-14 w-14 items-center justify-center rounded-2xl border border-ink bg-ink dark:border-sunglow/25 dark:bg-sunglow/15">
                <SlidersHorizontal color={COLORS.sunglow} size={24} strokeWidth={1.8} />
              </View>
              <Text className="text-center" variant="subtitle">
                {es.rules.emptyTitle}
              </Text>
              <Text className="mt-2 max-w-[280px] text-center" tone="muted" variant="body">
                {es.rules.emptyDescription}
              </Text>
              <View className="mt-6 w-full">
                <Button
                  fullWidth
                  label={es.rules.createButton}
                  onPress={() => router.push('/rules/new')}
                  variant="primary"
                />
              </View>
            </Card>
          ) : (
            <>
              <View className="gap-3">
                {rules.map((rule) => {
                  const summaryParts = rule.items
                    .map((item) => {
                      const pocketName = pocketNameById.get(item.pocketId);
                      return pocketName ? `${item.percent}% ${pocketName}` : `${item.percent}%`;
                    })
                    .join(' · ');

                  return (
                    <Card
                      key={rule.id}
                      onPress={() =>
                        router.push({ pathname: '/rules/new', params: { id: rule.id } })
                      }
                      variant="glass"
                    >
                      <View className="flex-row items-center gap-3">
                        <View className="h-10 w-10 items-center justify-center rounded-xl border border-ink bg-ink dark:border-sunglow/25 dark:bg-sunglow/15">
                          <SlidersHorizontal color={COLORS.sunglow} size={18} strokeWidth={1.9} />
                        </View>
                        <View className="min-w-0 flex-1">
                          <Text numberOfLines={1} variant="subtitle">
                            {rule.name}
                          </Text>
                          <Text className="mt-0.5" numberOfLines={2} tone="muted" variant="caption">
                            {summaryParts || es.rules.itemSummary(rule.items.length)}
                          </Text>
                        </View>
                        <ChevronRight color={chevronColor} size={18} strokeWidth={2} />
                      </View>
                    </Card>
                  );
                })}
              </View>

              <Button
                fullWidth
                label={es.rules.createButton}
                leftIcon={<Plus color={COLORS.white} size={18} strokeWidth={2.2} />}
                onPress={() => router.push('/rules/new')}
                size="lg"
                variant="primary"
              />
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}
