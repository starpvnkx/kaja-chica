import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Switch, TextInput, View } from 'react-native';

import { Button, Card, SpringPressable, Text } from '@/components/ui';
import type { DomainErrorCode } from '@/domain/errors';
import {
  POCKET_COLOR_TOKENS,
  POCKET_ICON_IDS,
  type PocketColorToken,
  type PocketFormValues,
  type PocketIconId,
  pocketFormSchema,
} from '@/domain/schemas';
import { getCurrencySymbol } from '@/domain/money';
import type { PeriodType } from '@/domain/types';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useCurrencyCode } from '@/hooks/useCurrency';
import { es } from '@/i18n/es';
import { getPocketColorHex } from '@/lib/pocketIcons';
import { COLORS } from '@/lib/theme';

import { PocketIconGlyph } from './PocketIcon';

export interface PocketFormProps {
  readonly mode: 'create' | 'edit';
  readonly defaultValues?: Partial<PocketFormValues>;
  readonly isSubmitting?: boolean;
  readonly submitError?: string | null;
  readonly onSubmit: (values: PocketFormValues) => void | Promise<void>;
  readonly onArchive?: () => void;
  readonly onDelete?: () => void;
}

const COLOR_SWATCH_CLASSES: Record<PocketColorToken, string> = {
  rose: 'bg-rose',
  volt: 'bg-volt border border-ink/15 dark:border-transparent',
  white: 'bg-white border border-ink/20 dark:border-transparent',
  ink: 'bg-ink border border-ink/20 dark:border-white/30',
};

function translateValidationError(code: string | undefined): string | undefined {
  if (!code) {
    return undefined;
  }
  if (code in es.domainErrors) {
    return es.domainErrors[code as DomainErrorCode];
  }
  return code;
}

export function PocketForm({
  mode,
  defaultValues,
  isSubmitting = false,
  submitError,
  onSubmit,
  onArchive,
  onDelete,
}: PocketFormProps) {
  const { isDark } = useAppTheme();
  const currencySymbol = getCurrencySymbol(useCurrencyCode());
  const budgetFieldLabel = es.pockets.budgetLabel(currencySymbol);
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<PocketFormValues>({
    resolver: zodResolver(pocketFormSchema),
    defaultValues: {
      name: defaultValues?.name ?? '',
      budgetInput: defaultValues?.budgetInput ?? '',
      icon: defaultValues?.icon ?? 'utensils',
      color: defaultValues?.color ?? 'rose',
      period: defaultValues?.period ?? 'monthly',
      carryOver: defaultValues?.carryOver ?? false,
    },
  });

  const selectedColor = useWatch({ control, name: 'color' });
  const nameError = translateValidationError(errors.name?.message);
  const budgetError = translateValidationError(errors.budgetInput?.message);
  const placeholderColor = isDark ? `${COLORS.white}66` : `${COLORS.ink}66`;

  return (
    <View className="gap-5">
      <View className="gap-2">
        <Text tone="muted" variant="label">
          {es.pockets.nameLabel}
        </Text>
        <Controller
          control={control}
          name="name"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              accessibilityLabel={es.pockets.nameLabel}
              className={`rounded-[18px] border bg-white/90 px-4 py-3.5 text-base text-ink dark:bg-surface/70 dark:text-white ${nameError ? 'border-flame' : 'border-ink/10 dark:border-white/15'}`}
              maxLength={40}
              onBlur={onBlur}
              onChangeText={onChange}
              placeholder={es.pockets.namePlaceholder}
              placeholderTextColor={placeholderColor}
              returnKeyType="next"
              testID="pocket-name-input"
              value={value}
            />
          )}
        />
        {nameError ? (
          <Text testID="pocket-name-error" tone="danger" variant="caption">
            {nameError}
          </Text>
        ) : null}
      </View>

      <View className="gap-2">
        <Text tone="muted" variant="label">
          {budgetFieldLabel}
        </Text>
        <Controller
          control={control}
          name="budgetInput"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              accessibilityLabel={budgetFieldLabel}
              className={`rounded-[18px] border bg-white/90 px-4 py-3.5 text-base text-ink dark:bg-surface/70 dark:text-white ${budgetError ? 'border-flame' : 'border-ink/10 dark:border-white/15'}`}
              keyboardType="decimal-pad"
              onBlur={onBlur}
              onChangeText={onChange}
              placeholder={es.pockets.budgetPlaceholder}
              placeholderTextColor={placeholderColor}
              returnKeyType="done"
              testID="pocket-budget-input"
              value={value}
            />
          )}
        />
        {budgetError ? (
          <Text testID="pocket-budget-error" tone="danger" variant="caption">
            {budgetError}
          </Text>
        ) : null}
      </View>

      <View className="gap-2">
        <Text tone="muted" variant="label">
          {es.pockets.periodLabel}
        </Text>
        <Controller
          control={control}
          name="period"
          render={({ field: { onChange, value } }) => {
            const periods: readonly { id: PeriodType; label: string }[] = [
              { id: 'monthly', label: es.pockets.periodMonthly },
              { id: 'biweekly', label: es.pockets.periodBiweekly },
              { id: 'weekly', label: es.pockets.periodWeekly },
            ];

            return (
              <View className="flex-row rounded-full border border-ink/10 bg-ink/10 p-1 dark:border-white/15 dark:bg-ink/80">
                {periods.map((item) => {
                  const isActive = value === item.id;
                  return (
                    <View className="flex-1" key={item.id}>
                      <SpringPressable
                        accessibilityRole="button"
                        accessibilityState={{ selected: isActive }}
                        className={`min-h-[42px] w-full items-center justify-center rounded-full ${isActive ? 'bg-ink dark:bg-rose' : 'bg-transparent'}`}
                        haptic="selection"
                        onPress={() => onChange(item.id)}
                        scaleTo={0.96}
                        testID={`pocket-period-${item.id}`}
                      >
                        <Text
                          tone={isActive ? (isDark ? 'onAccent' : 'onPrimary') : 'muted'}
                          variant="subtitle"
                        >
                          {item.label}
                        </Text>
                      </SpringPressable>
                    </View>
                  );
                })}
              </View>
            );
          }}
        />
      </View>

      <Controller
        control={control}
        name="carryOver"
        render={({ field: { onChange, value } }) => (
          <Card className="flex-row items-center justify-between gap-3" variant="glass">
            <View className="flex-1">
              <Text variant="subtitle">{es.pockets.carryOverLabel}</Text>
              <Text className="mt-0.5" tone="muted" variant="caption">
                {es.pockets.carryOverHint}
              </Text>
            </View>
            <Switch
              accessibilityLabel={es.pockets.carryOverLabel}
              onValueChange={onChange}
              testID="pocket-carry-over-switch"
              thumbColor={value ? COLORS.white : isDark ? COLORS.white : COLORS.ink}
              trackColor={{
                false: isDark ? `${COLORS.white}26` : `${COLORS.ink}22`,
                true: isDark ? COLORS.rose : COLORS.ink,
              }}
              value={value}
            />
          </Card>
        )}
      />

      <View className="gap-2">
        <Text tone="muted" variant="label">
          {es.pockets.colorLabel}
        </Text>
        <Controller
          control={control}
          name="color"
          render={({ field: { onChange, value } }) => (
            <View className="flex-row gap-3">
              {POCKET_COLOR_TOKENS.map((token) => {
                const isSelected = value === token;
                return (
                  <SpringPressable
                    accessibilityLabel={es.pockets.colors[token]}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    className={`h-11 w-11 items-center justify-center rounded-full border ${isSelected ? 'border-ink bg-white dark:border-white dark:bg-surface' : 'border-ink/10 bg-white/70 dark:border-white/15 dark:bg-surface/60'}`}
                    haptic="selection"
                    key={token}
                    onPress={() => onChange(token)}
                    scaleTo={0.9}
                    testID={`pocket-color-${token}`}
                  >
                    <View className={`h-5 w-5 rounded-full ${COLOR_SWATCH_CLASSES[token]}`} />
                  </SpringPressable>
                );
              })}
            </View>
          )}
        />
      </View>

      <View className="gap-2">
        <Text tone="muted" variant="label">
          {es.pockets.iconLabel}
        </Text>
        <Controller
          control={control}
          name="icon"
          render={({ field: { onChange, value } }) => (
            <View className="flex-row flex-wrap gap-2.5">
              {POCKET_ICON_IDS.map((iconId: PocketIconId) => {
                const isSelected = value === iconId;
                const strokeColor = isSelected
                  ? getPocketColorHex(selectedColor)
                  : isDark
                    ? COLORS.white
                    : COLORS.ink;

                return (
                  <SpringPressable
                    accessibilityLabel={es.pockets.icons[iconId]}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    className={`h-12 w-12 items-center justify-center rounded-[16px] border ${isSelected ? 'border-ink bg-ink dark:border-rose dark:bg-surface' : 'border-ink/10 bg-white/90 dark:border-white/15 dark:bg-surface/60'}`}
                    haptic="selection"
                    key={iconId}
                    onPress={() => onChange(iconId)}
                    scaleTo={0.92}
                    testID={`pocket-icon-${iconId}`}
                  >
                    <PocketIconGlyph color={strokeColor} icon={iconId} size={20} />
                  </SpringPressable>
                );
              })}
            </View>
          )}
        />
      </View>

      {submitError ? (
        <View className="rounded-2xl border border-flame/30 bg-flame/15 px-4 py-3">
          <Text tone="danger" variant="caption">
            {submitError}
          </Text>
        </View>
      ) : null}

      <View className="mt-2 gap-3">
        <Button
          fullWidth
          label={mode === 'create' ? es.pockets.createSubmit : es.pockets.saveSubmit}
          loading={isSubmitting}
          onPress={handleSubmit(onSubmit)}
          size="lg"
          testID="pocket-submit-button"
          variant="primary"
        />

        {mode === 'edit' && onArchive ? (
          <Button
            disabled={isSubmitting}
            fullWidth
            label={es.pockets.archiveAction}
            onPress={onArchive}
            testID="pocket-archive-button"
            variant="secondary"
          />
        ) : null}

        {mode === 'edit' && onDelete ? (
          <Button
            disabled={isSubmitting}
            fullWidth
            label={es.pockets.deleteAction}
            onPress={onDelete}
            testID="pocket-delete-button"
            variant="danger"
          />
        ) : null}
      </View>
    </View>
  );
}
