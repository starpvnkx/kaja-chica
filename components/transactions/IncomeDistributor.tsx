import {
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';

import { PocketIcon } from '@/components/pockets/PocketIcon';
import { Button, Card, SpringPressable, Text } from '@/components/ui';
import {
  type Allocation,
  equalDistributionStrategy,
  percentageDistributionStrategy,
} from '@/domain/distribution';
import { type Cents, ZERO_CENTS, cents, formatMoney, subtract, sum, toCents } from '@/domain/money';
import type { DistributionRuleWithItems, Pocket } from '@/domain/types';
import { useAppTheme } from '@/hooks/useAppTheme';
import { es } from '@/i18n/es';
import { formatShortDay, isSameLocalDay, nowIso, shiftDaysIso } from '@/lib/date';
import { triggerHaptic } from '@/lib/haptics';
import { COLORS } from '@/lib/theme';

export type IncomeMode = 'general' | 'manual' | 'rule' | 'equal';

export interface IncomeDistributorSubmitValues {
  readonly totalCents: Cents;
  readonly allocations: readonly Allocation[];
  readonly occurredAt: string;
  readonly note: string | null;
}

export interface IncomeDistributorProps {
  readonly pockets: readonly Pocket[];
  readonly rules: readonly DistributionRuleWithItems[];
  readonly isSubmitting?: boolean;
  readonly submitError?: string | null;
  readonly onSubmit: (values: IncomeDistributorSubmitValues) => void | Promise<void>;
  readonly onManageRules?: () => void;
}

function tryParseCents(raw: string): Cents | null {
  const trimmed = raw.trim();
  if (trimmed === '') {
    return ZERO_CENTS;
  }
  try {
    return toCents(trimmed);
  } catch {
    return null;
  }
}

export function IncomeDistributor({
  pockets,
  rules,
  isSubmitting = false,
  submitError,
  onSubmit,
  onManageRules,
}: IncomeDistributorProps) {
  const { isDark } = useAppTheme();
  const [totalInput, setTotalInput] = useState('');
  const [mode, setMode] = useState<IncomeMode>('general');
  const [selectedRuleId, setSelectedRuleId] = useState<string>(rules[0]?.id ?? '');
  const [manualAmounts, setManualAmounts] = useState<Record<string, string>>({});
  const [occurredAt, setOccurredAt] = useState<string>(() => nowIso());
  const [note, setNote] = useState('');

  const fgIconColor = isDark ? COLORS.white : COLORS.ink;
  const placeholderColor = isDark ? `${COLORS.white}66` : `${COLORS.ink}66`;
  const isToday = isSameLocalDay(new Date(occurredAt), new Date());
  const dateLabel = formatShortDay(occurredAt, es.dates);

  const parsedTotal = tryParseCents(totalInput);
  const totalCents: Cents =
    parsedTotal !== null && parsedTotal > ZERO_CENTS ? parsedTotal : ZERO_CENTS;

  const activeRule = useMemo(
    () => rules.find((rule) => rule.id === selectedRuleId) ?? rules[0],
    [rules, selectedRuleId],
  );

  const activePocketIds = useMemo(() => new Set(pockets.map((p) => p.id)), [pockets]);

  const computedAllocations = useMemo<{
    readonly allocations: readonly Allocation[];
    readonly hasInvalidInput: boolean;
  }>(() => {
    if (totalCents <= ZERO_CENTS || mode === 'general') {
      return { allocations: [], hasInvalidInput: false };
    }

    if (mode === 'equal') {
      if (pockets.length === 0) {
        return { allocations: [], hasInvalidInput: false };
      }
      return {
        allocations: equalDistributionStrategy.allocate(
          totalCents,
          pockets.map((pocket) => ({ pocketId: pocket.id })),
        ),
        hasInvalidInput: false,
      };
    }

    if (mode === 'rule') {
      if (!activeRule) {
        return { allocations: [], hasInvalidInput: false };
      }
      const validItems = activeRule.items.filter((item) => activePocketIds.has(item.pocketId));
      const percentSum = validItems.reduce((acc, item) => acc + item.percent, 0);
      if (validItems.length === 0 || percentSum !== 100) {
        return { allocations: [], hasInvalidInput: true };
      }
      return {
        allocations: percentageDistributionStrategy.allocate(totalCents, validItems),
        hasInvalidInput: false,
      };
    }

    // Manual mode
    let hasInvalidInput = false;
    const list: Allocation[] = [];
    for (const pocket of pockets) {
      const raw = manualAmounts[pocket.id] ?? '';
      const parsed = tryParseCents(raw);
      if (parsed === null) {
        hasInvalidInput = true;
      } else if (parsed > ZERO_CENTS) {
        list.push({ pocketId: pocket.id, amountCents: parsed });
      }
    }
    return { allocations: list, hasInvalidInput };
  }, [totalCents, mode, pockets, activeRule, activePocketIds, manualAmounts]);

  const allocatedByPocket = useMemo(() => {
    const map = new Map<string, Cents>();
    for (const item of computedAllocations.allocations) {
      map.set(item.pocketId, item.amountCents);
    }
    return map;
  }, [computedAllocations.allocations]);

  const allocatedTotal = sum(computedAllocations.allocations.map((item) => item.amountCents));
  const diffCents = subtract(totalCents, allocatedTotal);
  const isExactMatch =
    totalCents > ZERO_CENTS && !computedAllocations.hasInvalidInput && diffCents === ZERO_CENTS;
  const canSubmit = mode === 'general' ? totalCents > ZERO_CENTS : isExactMatch;

  const handleShiftDay = (delta: number) => {
    if (delta > 0 && isToday) {
      return;
    }
    triggerHaptic('selection');
    setOccurredAt((current) => shiftDaysIso(current, delta));
  };

  const handleSubmit = () => {
    if (!canSubmit) {
      return;
    }
    const trimmedNote = note.trim();
    void onSubmit({
      totalCents,
      allocations: mode === 'general' ? [] : computedAllocations.allocations,
      occurredAt,
      note: trimmedNote.length > 0 ? trimmedNote : null,
    });
  };

  const modes: readonly { readonly id: IncomeMode; readonly label: string }[] = [
    { id: 'general', label: es.income.modeGeneral },
    { id: 'manual', label: es.income.modeManual },
    { id: 'rule', label: es.income.modeRule },
    { id: 'equal', label: es.income.modeEqual },
  ];

  return (
    <View className="gap-5">
      <View className="gap-2">
        <Text tone="muted" variant="label">
          {es.income.totalLabel}
        </Text>
        <TextInput
          accessibilityLabel={es.income.totalLabel}
          className="rounded-[20px] border border-ink/10 bg-white/90 px-4 py-4 text-2xl font-bold text-ink dark:border-white/15 dark:bg-navy/70 dark:text-white"
          keyboardType="decimal-pad"
          onChangeText={setTotalInput}
          placeholder={es.income.totalPlaceholder}
          placeholderTextColor={placeholderColor}
          style={{ fontVariant: ['tabular-nums'] }}
          testID="income-total-input"
          value={totalInput}
        />
      </View>

      <View className="flex-row rounded-full border border-ink/10 bg-ink/10 p-1 dark:border-white/15 dark:bg-ink/80">
        {modes.map((item) => {
          const isActive = mode === item.id;
          return (
            <View className="flex-1" key={item.id}>
              <SpringPressable
                accessibilityRole="button"
                accessibilityState={{ selected: isActive }}
                className={`min-h-[40px] w-full items-center justify-center rounded-full px-2 ${isActive ? 'bg-ink dark:bg-lime' : 'bg-transparent'}`}
                haptic="selection"
                onPress={() => setMode(item.id)}
                scaleTo={0.96}
                testID={`income-mode-${item.id}`}
              >
                <Text
                  numberOfLines={1}
                  tone={isActive ? (isDark ? 'onAccent' : 'onPrimary') : 'muted'}
                  variant="caption"
                >
                  {item.label}
                </Text>
              </SpringPressable>
            </View>
          );
        })}
      </View>

      {mode === 'rule' ? (
        <View className="gap-2.5">
          <View className="flex-row items-center justify-between">
            <Text tone="muted" variant="label">
              {es.income.rulesLabel}
            </Text>
            {onManageRules ? (
              <Pressable onPress={onManageRules} testID="income-manage-rules-button">
                <Text tone="accent" variant="caption">
                  {es.income.manageRulesAction}
                </Text>
              </Pressable>
            ) : null}
          </View>

          {rules.length === 0 ? (
            <Card className="gap-3" variant="glass">
              <Text tone="muted" variant="caption">
                {es.income.noRulesHint}
              </Text>
              {onManageRules ? (
                <Button
                  label={es.rules.createButton}
                  leftIcon={
                    <SlidersHorizontal
                      color={isDark ? COLORS.white : COLORS.ink}
                      size={16}
                      strokeWidth={2}
                    />
                  }
                  onPress={onManageRules}
                  variant="secondary"
                />
              ) : null}
            </Card>
          ) : (
            <ScrollView
              contentContainerClassName="gap-2"
              horizontal
              showsHorizontalScrollIndicator={false}
            >
              {rules.map((rule) => {
                const isSelected = activeRule?.id === rule.id;
                return (
                  <SpringPressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    className={`min-h-[42px] items-center justify-center rounded-full border px-4 py-2 ${isSelected ? 'border-ink bg-ink dark:border-lime dark:bg-lime' : 'border-ink/10 bg-white/90 dark:border-white/15 dark:bg-navy/70'}`}
                    haptic="selection"
                    key={rule.id}
                    onPress={() => setSelectedRuleId(rule.id)}
                    scaleTo={0.94}
                    testID={`income-rule-chip-${rule.id}`}
                  >
                    <Text
                      tone={isSelected ? (isDark ? 'onAccent' : 'onPrimary') : 'default'}
                      variant="subtitle"
                    >
                      {rule.name}
                    </Text>
                  </SpringPressable>
                );
              })}
            </ScrollView>
          )}
        </View>
      ) : null}

      {mode === 'general' ? (
        <Card variant="glass">
          <Text tone="muted" variant="caption">
            {es.income.generalHint}
          </Text>
        </Card>
      ) : (
        <>
          <View className="gap-2.5">
            <Text tone="muted" variant="label">
              {es.income.allocationsLabel}
            </Text>

            {pockets.length === 0 ? (
              <Card variant="glass">
                <Text tone="muted" variant="caption">
                  {es.income.noPocketsMessage}
                </Text>
              </Card>
            ) : (
              <View className="gap-2.5">
                {pockets.map((pocket) => {
                  const allocated = allocatedByPocket.get(pocket.id) ?? ZERO_CENTS;
                  const rulePercent =
                    mode === 'rule'
                      ? activeRule?.items.find((item) => item.pocketId === pocket.id)?.percent
                      : undefined;

                  return (
                    <Card className="py-3" key={pocket.id} variant="glass">
                      <View className="flex-row items-center gap-3">
                        <PocketIcon color={pocket.color} icon={pocket.icon} size={18} />
                        <View className="min-w-0 flex-1">
                          <Text numberOfLines={1} variant="subtitle">
                            {pocket.name}
                          </Text>
                          {rulePercent !== undefined ? (
                            <Text tone="muted" variant="caption">
                              {`${rulePercent}%`}
                            </Text>
                          ) : null}
                        </View>

                        {mode === 'manual' ? (
                          <TextInput
                            accessibilityLabel={pocket.name}
                            className="min-w-[110px] rounded-xl border border-ink/10 bg-white px-3 py-2 text-right text-base font-semibold text-ink dark:border-white/15 dark:bg-ink/70 dark:text-white"
                            keyboardType="decimal-pad"
                            onChangeText={(text) =>
                              setManualAmounts((prev) => ({ ...prev, [pocket.id]: text }))
                            }
                            placeholder="0.00"
                            placeholderTextColor={placeholderColor}
                            style={{ fontVariant: ['tabular-nums'] }}
                            testID={`income-manual-input-${pocket.id}`}
                            value={manualAmounts[pocket.id] ?? ''}
                          />
                        ) : (
                          <Text
                            testID={`income-allocated-${pocket.id}`}
                            tone={allocated > ZERO_CENTS ? 'accent' : 'muted'}
                            variant="amount"
                          >
                            {formatMoney(allocated)}
                          </Text>
                        )}
                      </View>
                    </Card>
                  );
                })}
              </View>
            )}
          </View>

          {totalCents > ZERO_CENTS && pockets.length > 0 ? (
            <View
              className={`flex-row items-center gap-2.5 rounded-[18px] border px-4 py-3 ${isExactMatch ? 'border-royal/30 bg-royal/10 dark:border-lime/30 dark:bg-lime/15' : 'border-coral/35 bg-coral/15'}`}
              testID="income-balance-status"
            >
              {isExactMatch ? (
                <CheckCircle2
                  color={isDark ? COLORS.lime : COLORS.royal}
                  size={18}
                  strokeWidth={2}
                />
              ) : null}
              <Text tabular tone={isExactMatch ? 'accent' : 'danger'} variant="caption">
                {isExactMatch
                  ? es.income.exactMatch
                  : diffCents > ZERO_CENTS
                    ? es.income.remainingToAssign(formatMoney(diffCents))
                    : es.income.overAssigned(formatMoney(cents(Math.abs(diffCents))))}
              </Text>
            </View>
          ) : null}
        </>
      )}

      <View className="flex-row items-center gap-2.5">
        <View className="flex-row items-center rounded-[18px] border border-ink/10 bg-white/90 px-1.5 py-1 dark:border-white/15 dark:bg-navy/70">
          <Pressable
            accessibilityLabel={es.dates.previousDayA11y}
            accessibilityRole="button"
            className="h-9 w-9 items-center justify-center rounded-xl active:bg-ink/10 dark:active:bg-white/10"
            onPress={() => handleShiftDay(-1)}
          >
            <ChevronLeft color={fgIconColor} size={18} strokeWidth={2} />
          </Pressable>
          <View className="flex-row items-center gap-1.5 px-2">
            <Calendar color={isDark ? COLORS.lime : COLORS.royal} size={14} strokeWidth={2} />
            <Text variant="caption">{dateLabel}</Text>
          </View>
          <Pressable
            accessibilityLabel={es.dates.nextDayA11y}
            accessibilityRole="button"
            className={`h-9 w-9 items-center justify-center rounded-xl ${isToday ? 'opacity-30' : 'active:bg-ink/10 dark:active:bg-white/10'}`}
            disabled={isToday}
            onPress={() => handleShiftDay(1)}
          >
            <ChevronRight color={fgIconColor} size={18} strokeWidth={2} />
          </Pressable>
        </View>

        <TextInput
          accessibilityLabel={es.expenses.noteA11y}
          className="min-h-[44px] flex-1 rounded-[18px] border border-ink/10 bg-white/90 px-3.5 text-sm text-ink dark:border-white/15 dark:bg-navy/70 dark:text-white"
          maxLength={140}
          onChangeText={setNote}
          placeholder={es.income.notePlaceholder}
          placeholderTextColor={placeholderColor}
          testID="income-note-input"
          value={note}
        />
      </View>

      {submitError ? (
        <View className="rounded-2xl border border-coral/30 bg-coral/15 px-4 py-3">
          <Text tone="danger" variant="caption">
            {submitError}
          </Text>
        </View>
      ) : null}

      <Button
        disabled={!canSubmit}
        fullWidth
        label={es.income.submitAction}
        loading={isSubmitting}
        onPress={handleSubmit}
        size="lg"
        testID="income-submit-button"
        variant="primary"
      />
    </View>
  );
}
