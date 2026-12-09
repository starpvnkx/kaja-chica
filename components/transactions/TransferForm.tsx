import { ArrowLeftRight, Calendar, ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';

import { PocketIconGlyph } from '@/components/pockets/PocketIcon';
import { Button, SpringPressable, Text } from '@/components/ui';
import { type Cents, ZERO_CENTS, getCurrencySymbol, toCents } from '@/domain/money';
import type { Pocket } from '@/domain/types';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useCurrencyCode } from '@/hooks/useCurrency';
import { es } from '@/i18n/es';
import { formatShortDay, isSameLocalDay, nowIso, shiftDaysIso } from '@/lib/date';
import { triggerHaptic } from '@/lib/haptics';
import { getPocketColorHex } from '@/lib/pocketIcons';
import { COLORS } from '@/lib/theme';

export interface TransferFormSubmitValues {
  readonly amountCents: Cents;
  readonly fromPocketId: string;
  readonly toPocketId: string;
  readonly occurredAt: string;
  readonly note: string | null;
}

export interface TransferFormProps {
  readonly pockets: readonly Pocket[];
  readonly isSubmitting?: boolean;
  readonly submitError?: string | null;
  readonly onSubmit: (values: TransferFormSubmitValues) => void | Promise<void>;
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

export function TransferForm({
  pockets,
  isSubmitting = false,
  submitError,
  onSubmit,
}: TransferFormProps) {
  const { isDark } = useAppTheme();
  const currencySymbol = getCurrencySymbol(useCurrencyCode());
  const amountFieldLabel = es.transfer.amountLabel(currencySymbol);
  const [fromPocketId, setFromPocketId] = useState<string>(pockets[0]?.id ?? '');
  const [toPocketId, setToPocketId] = useState<string>(pockets[1]?.id ?? pockets[0]?.id ?? '');
  const [amountInput, setAmountInput] = useState('');
  const [occurredAt, setOccurredAt] = useState<string>(() => nowIso());
  const [note, setNote] = useState('');

  const fgIconColor = isDark ? COLORS.white : COLORS.ink;
  const placeholderColor = isDark ? `${COLORS.white}66` : `${COLORS.ink}66`;
  const isToday = isSameLocalDay(new Date(occurredAt), new Date());
  const dateLabel = formatShortDay(occurredAt, es.dates);

  const parsedAmount = tryParseCents(amountInput);
  const amountCents: Cents =
    parsedAmount !== null && parsedAmount > ZERO_CENTS ? parsedAmount : ZERO_CENTS;
  const isSamePocket = Boolean(fromPocketId && toPocketId && fromPocketId === toPocketId);
  const canSubmit = Boolean(
    fromPocketId && toPocketId && !isSamePocket && amountCents > ZERO_CENTS,
  );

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
      amountCents,
      fromPocketId,
      toPocketId,
      occurredAt,
      note: trimmedNote.length > 0 ? trimmedNote : null,
    });
  };

  const renderPocketRow = (
    selectedId: string,
    onSelect: (id: string) => void,
    prefix: 'from' | 'to',
  ) => (
    <ScrollView contentContainerClassName="gap-2" horizontal showsHorizontalScrollIndicator={false}>
      {pockets.map((pocket) => {
        const isSelected = selectedId === pocket.id;
        const iconColor = isSelected
          ? isDark
            ? COLORS.ink
            : COLORS.white
          : getPocketColorHex(pocket.color);

        return (
          <SpringPressable
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            className={`min-h-[42px] flex-row items-center gap-2 rounded-full border px-3.5 py-2 ${isSelected ? 'border-ink bg-ink dark:border-rose dark:bg-rose' : 'border-ink/10 bg-white/90 dark:border-white/15 dark:bg-surface/70'}`}
            haptic="selection"
            key={`${prefix}-${pocket.id}`}
            onPress={() => onSelect(pocket.id)}
            scaleTo={0.94}
            testID={`transfer-${prefix}-${pocket.id}`}
          >
            <PocketIconGlyph color={iconColor} icon={pocket.icon} size={15} />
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
  );

  return (
    <View className="gap-5">
      <View className="gap-2">
        <Text tone="muted" variant="label">
          {amountFieldLabel}
        </Text>
        <TextInput
          accessibilityLabel={amountFieldLabel}
          className="rounded-[20px] border border-ink/10 bg-white/90 px-4 py-4 text-2xl font-bold text-ink dark:border-white/15 dark:bg-surface/70 dark:text-white"
          keyboardType="decimal-pad"
          onChangeText={setAmountInput}
          placeholder="0.00"
          placeholderTextColor={placeholderColor}
          style={{ fontVariant: ['tabular-nums'] }}
          testID="transfer-amount-input"
          value={amountInput}
        />
      </View>

      <View className="gap-2">
        <Text tone="muted" variant="label">
          {es.transfer.fromLabel}
        </Text>
        {renderPocketRow(fromPocketId, setFromPocketId, 'from')}
      </View>

      <View className="items-center">
        <View className="h-8 w-8 items-center justify-center rounded-full border border-ink/10 bg-white/90 dark:border-white/15 dark:bg-surface/70">
          <ArrowLeftRight color={isDark ? COLORS.rose : COLORS.ink} size={15} strokeWidth={2} />
        </View>
      </View>

      <View className="gap-2">
        <Text tone="muted" variant="label">
          {es.transfer.toLabel}
        </Text>
        {renderPocketRow(toPocketId, setToPocketId, 'to')}
        {isSamePocket ? (
          <Text tone="danger" variant="caption">
            {es.domainErrors.SAME_POCKET_TRANSFER}
          </Text>
        ) : null}
      </View>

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
          placeholder={es.transfer.notePlaceholder}
          placeholderTextColor={placeholderColor}
          testID="transfer-note-input"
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
        label={es.transfer.submitAction}
        loading={isSubmitting}
        onPress={handleSubmit}
        size="lg"
        testID="transfer-submit-button"
        variant="primary"
      />
    </View>
  );
}
