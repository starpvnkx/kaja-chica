import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { Button, Card, Text } from '@/components/ui';
import type { Allocation } from '@/domain/distribution';
import { type Cents, ZERO_CENTS, getCurrencySymbol, toCents } from '@/domain/money';
import type { DistributionRuleWithItems, Pocket } from '@/domain/types';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useCurrencyCode } from '@/hooks/useCurrency';
import { es } from '@/i18n/es';
import { formatShortDay, isSameLocalDay, nowIso, shiftDaysIso } from '@/lib/date';
import { triggerHaptic } from '@/lib/haptics';
import { COLORS } from '@/lib/theme';

export interface IncomeDistributorSubmitValues {
  readonly totalCents: Cents;
  readonly allocations: readonly Allocation[];
  readonly occurredAt: string;
  readonly note: string | null;
}

export interface IncomeDistributorProps {
  readonly pockets?: readonly Pocket[];
  readonly rules?: readonly DistributionRuleWithItems[];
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
  isSubmitting = false,
  submitError,
  onSubmit,
}: IncomeDistributorProps) {
  const { isDark } = useAppTheme();
  const currencySymbol = getCurrencySymbol(useCurrencyCode());
  const totalFieldLabel = es.income.totalLabel(currencySymbol);
  const [totalInput, setTotalInput] = useState('');
  const [occurredAt, setOccurredAt] = useState<string>(() => nowIso());
  const [note, setNote] = useState('');

  const fgIconColor = isDark ? COLORS.white : COLORS.ink;
  const placeholderColor = isDark ? `${COLORS.white}66` : `${COLORS.ink}66`;
  const isToday = isSameLocalDay(new Date(occurredAt), new Date());
  const dateLabel = formatShortDay(occurredAt, es.dates);

  const parsedTotal = tryParseCents(totalInput);
  const totalCents: Cents =
    parsedTotal !== null && parsedTotal > ZERO_CENTS ? parsedTotal : ZERO_CENTS;
  const canSubmit = totalCents > ZERO_CENTS;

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
      allocations: [],
      occurredAt,
      note: trimmedNote.length > 0 ? trimmedNote : null,
    });
  };

  return (
    <View className="gap-5">
      <View className="gap-2">
        <Text tone="muted" variant="label">
          {totalFieldLabel}
        </Text>
        <TextInput
          accessibilityLabel={totalFieldLabel}
          className="rounded-[20px] border border-ink/10 bg-white/90 px-4 py-4 text-2xl font-bold text-ink dark:border-white/15 dark:bg-surface/70 dark:text-white"
          keyboardType="decimal-pad"
          onChangeText={setTotalInput}
          placeholder={es.income.totalPlaceholder}
          placeholderTextColor={placeholderColor}
          style={{ fontVariant: ['tabular-nums'] }}
          testID="income-total-input"
          value={totalInput}
        />
      </View>

      <Card variant="glass">
        <Text tone="muted" variant="caption">
          {es.income.generalHint}
        </Text>
      </Card>

      <View className="flex-row items-center gap-2.5">
        <View className="flex-row items-center rounded-[18px] border border-ink/10 bg-white/90 px-1.5 py-1 dark:border-white/15 dark:bg-surface/70">
          <Pressable
            accessibilityLabel={es.dates.previousDayA11y}
            accessibilityRole="button"
            className="h-9 w-9 items-center justify-center rounded-xl active:bg-ink/10 dark:active:bg-white/10"
            onPress={() => handleShiftDay(-1)}
          >
            <ChevronLeft color={fgIconColor} size={18} strokeWidth={2} />
          </Pressable>
          <View className="flex-row items-center gap-1.5 px-2">
            <Calendar color={isDark ? COLORS.rose : COLORS.ink} size={14} strokeWidth={2} />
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
          className="min-h-[44px] flex-1 rounded-[18px] border border-ink/10 bg-white/90 px-3.5 text-sm text-ink dark:border-white/15 dark:bg-surface/70 dark:text-white"
          maxLength={140}
          onChangeText={setNote}
          placeholder={es.income.notePlaceholder}
          placeholderTextColor={placeholderColor}
          testID="income-note-input"
          value={note}
        />
      </View>

      {submitError ? (
        <View className="rounded-2xl border border-flame/30 bg-flame/15 px-4 py-3">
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
