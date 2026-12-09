import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';

import { PocketIconGlyph } from '@/components/pockets/PocketIcon';
import { Button, HeroAmount, NumPad, SpringPressable, Text } from '@/components/ui';
import {
  type Cents,
  type CurrencyCode,
  ZERO_CENTS,
  getCurrencySymbol,
  getLocaleForCurrency,
  toCents,
} from '@/domain/money';
import type { Pocket } from '@/domain/types';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useCurrencyCode } from '@/hooks/useCurrency';
import { es } from '@/i18n/es';
import { formatShortDay, isSameLocalDay, nowIso, shiftDaysIso } from '@/lib/date';
import { triggerHaptic } from '@/lib/haptics';
import { getPocketColorHex } from '@/lib/pocketIcons';
import { COLORS } from '@/lib/theme';

export interface ExpenseEditorSubmitValues {
  readonly amountCents: Cents;
  readonly pocketId: string;
  readonly occurredAt: string;
  readonly note: string | null;
}

export interface ExpenseEditorProps {
  readonly mode: 'create' | 'edit';
  readonly pockets: readonly Pocket[];
  readonly initialAmount?: string;
  readonly initialPocketId?: string;
  readonly initialOccurredAt?: string;
  readonly initialNote?: string;
  readonly isSubmitting?: boolean;
  readonly submitError?: string | null;
  readonly onSubmit: (values: ExpenseEditorSubmitValues) => void | Promise<void>;
  readonly onDelete?: () => void;
}

function formatDisplayAmount(raw: string, currency: CurrencyCode): string {
  const symbol = getCurrencySymbol(currency);
  if (raw === '') {
    return `${symbol}0.00`;
  }
  const [wholeRaw = '0', decimalRaw] = raw.split('.');
  const wholeFormatted = Number(wholeRaw || '0').toLocaleString(getLocaleForCurrency(currency));
  if (raw.includes('.')) {
    return `${symbol}${wholeFormatted}.${decimalRaw ?? ''}`;
  }
  return `${symbol}${wholeFormatted}`;
}

export function ExpenseEditor({
  mode,
  pockets,
  initialAmount = '',
  initialPocketId,
  initialOccurredAt,
  initialNote = '',
  isSubmitting = false,
  submitError,
  onSubmit,
  onDelete,
}: ExpenseEditorProps) {
  const { isDark } = useAppTheme();
  const currencyCode = useCurrencyCode();
  const [amountInput, setAmountInput] = useState(initialAmount);
  const [selectedPocketId, setSelectedPocketId] = useState<string>(
    initialPocketId ?? pockets[0]?.id ?? '',
  );
  const [occurredAt, setOccurredAt] = useState<string>(() => initialOccurredAt ?? nowIso());
  const [note, setNote] = useState(initialNote);
  const [validationError, setValidationError] = useState<string | null>(null);

  const isToday = isSameLocalDay(new Date(occurredAt), new Date());
  const dateLabel = formatShortDay(occurredAt, es.dates);
  const effectiveError = validationError ?? submitError ?? null;
  const fgIconColor = isDark ? COLORS.white : COLORS.ink;
  const placeholderColor = isDark ? `${COLORS.white}66` : `${COLORS.ink}66`;

  const handleAmountChange = (next: string) => {
    setAmountInput(next);
    if (validationError) {
      setValidationError(null);
    }
  };

  const handleShiftDay = (delta: number) => {
    if (delta > 0 && isToday) {
      return;
    }
    triggerHaptic('selection');
    setOccurredAt((current) => shiftDaysIso(current, delta));
  };

  const handlePressSubmit = () => {
    let parsedCents: Cents;
    try {
      parsedCents = toCents(amountInput);
    } catch {
      setValidationError(es.domainErrors.AMOUNT_MUST_BE_POSITIVE);
      return;
    }

    if (parsedCents <= ZERO_CENTS) {
      setValidationError(es.domainErrors.AMOUNT_MUST_BE_POSITIVE);
      return;
    }

    if (!selectedPocketId) {
      setValidationError(es.expenses.selectPocketError);
      return;
    }

    setValidationError(null);
    const trimmedNote = note.trim();
    void onSubmit({
      amountCents: parsedCents,
      pocketId: selectedPocketId,
      occurredAt,
      note: trimmedNote.length > 0 ? trimmedNote : null,
    });
  };

  return (
    <View className="flex-1 justify-between gap-4">
      <View className="gap-4">
        <View className="items-center py-2">
          <HeroAmount
            centered
            formattedText={formatDisplayAmount(amountInput, currencyCode)}
            testID="expense-amount-display"
            tone={amountInput === '' ? 'muted' : 'default'}
          />
          {effectiveError ? (
            <Text
              className="mt-1.5 text-center"
              testID="expense-error"
              tone="danger"
              variant="caption"
            >
              {effectiveError}
            </Text>
          ) : null}
        </View>

        <View className="gap-2">
          <Text tone="muted" variant="label">
            {es.expenses.pocketLabel}
          </Text>
          <ScrollView
            contentContainerClassName="gap-2"
            horizontal
            showsHorizontalScrollIndicator={false}
          >
            {pockets.map((pocket) => {
              const isSelected = pocket.id === selectedPocketId;
              const iconColor = isSelected
                ? isDark
                  ? COLORS.ink
                  : COLORS.rose
                : isDark
                  ? getPocketColorHex(pocket.color)
                  : COLORS.ink;

              return (
                <SpringPressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  className={`min-h-[44px] flex-row items-center gap-2 rounded-full border px-3.5 py-2 ${isSelected ? 'border-ink bg-ink dark:border-rose dark:bg-rose' : 'border-ink/10 bg-white/90 dark:border-white/15 dark:bg-surface/70'}`}
                  haptic="selection"
                  key={pocket.id}
                  onPress={() => {
                    setSelectedPocketId(pocket.id);
                    if (validationError) {
                      setValidationError(null);
                    }
                  }}
                  scaleTo={0.94}
                  testID={`expense-pocket-chip-${pocket.id}`}
                >
                  <PocketIconGlyph color={iconColor} icon={pocket.icon} size={16} />
                  <Text
                    tone={isSelected ? (isDark ? 'onAccent' : 'onPrimary') : 'default'}
                    variant="subtitle"
                  >
                    {pocket.name}
                  </Text>
                </SpringPressable>
              );
            })}
          </ScrollView>
        </View>

        <View className="flex-row items-center gap-2.5">
          <View className="flex-row items-center rounded-[18px] border border-ink/10 bg-white/90 px-1.5 py-1 dark:border-white/15 dark:bg-surface/70">
            <Pressable
              accessibilityLabel={es.dates.previousDayA11y}
              accessibilityRole="button"
              className="h-9 w-9 items-center justify-center rounded-xl active:bg-ink/10 dark:active:bg-white/10"
              onPress={() => handleShiftDay(-1)}
              testID="expense-date-prev"
            >
              <ChevronLeft color={fgIconColor} size={18} strokeWidth={2} />
            </Pressable>
            <View className="flex-row items-center gap-1.5 px-2">
              <Calendar color={isDark ? COLORS.rose : COLORS.ink} size={14} strokeWidth={2} />
              <Text testID="expense-date-label" variant="caption">
                {dateLabel}
              </Text>
            </View>
            <Pressable
              accessibilityLabel={es.dates.nextDayA11y}
              accessibilityRole="button"
              className={`h-9 w-9 items-center justify-center rounded-xl ${isToday ? 'opacity-30' : 'active:bg-ink/10 dark:active:bg-white/10'}`}
              disabled={isToday}
              onPress={() => handleShiftDay(1)}
              testID="expense-date-next"
            >
              <ChevronRight color={fgIconColor} size={18} strokeWidth={2} />
            </Pressable>
          </View>

          <TextInput
            accessibilityLabel={es.expenses.noteA11y}
            className="min-h-[44px] flex-1 rounded-[18px] border border-ink/10 bg-white/90 px-3.5 text-sm text-ink dark:border-white/15 dark:bg-surface/70 dark:text-white"
            maxLength={140}
            onChangeText={setNote}
            placeholder={es.expenses.notePlaceholder}
            placeholderTextColor={placeholderColor}
            returnKeyType="done"
            testID="expense-note-input"
            value={note}
          />
        </View>
      </View>

      <View className="gap-3">
        <NumPad
          disabled={isSubmitting}
          onChange={handleAmountChange}
          testID="expense-numpad"
          value={amountInput}
        />

        <Button
          fullWidth
          label={mode === 'create' ? es.expenses.saveCreate : es.expenses.saveEdit}
          loading={isSubmitting}
          onPress={handlePressSubmit}
          size="lg"
          testID="expense-submit-button"
          variant="primary"
        />

        {mode === 'edit' && onDelete ? (
          <Button
            disabled={isSubmitting}
            fullWidth
            label={es.expenses.deleteAction}
            onPress={onDelete}
            testID="expense-delete-button"
            variant="danger"
          />
        ) : null}
      </View>
    </View>
  );
}
