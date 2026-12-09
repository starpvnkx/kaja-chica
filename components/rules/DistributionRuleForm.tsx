import { CheckCircle2 } from 'lucide-react-native';
import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { PocketIcon } from '@/components/pockets/PocketIcon';
import { Button, Card, Text } from '@/components/ui';
import type { Pocket } from '@/domain/types';
import { useAppTheme } from '@/hooks/useAppTheme';
import { es } from '@/i18n/es';
import { COLORS } from '@/lib/theme';

export interface DistributionRuleFormValues {
  readonly name: string;
  readonly items: readonly { readonly pocketId: string; readonly percent: number }[];
}

export interface DistributionRuleFormProps {
  readonly mode: 'create' | 'edit';
  readonly pockets: readonly Pocket[];
  readonly initialName?: string;
  readonly initialPercents?: Readonly<Record<string, number>>;
  readonly isSubmitting?: boolean;
  readonly submitError?: string | null;
  readonly onSubmit: (values: DistributionRuleFormValues) => void | Promise<void>;
  readonly onDelete?: () => void;
}

function parsePercent(raw: string): number {
  const digits = raw.replace(/[^0-9]/g, '');
  if (digits === '') {
    return 0;
  }
  const value = Number.parseInt(digits, 10);
  return Number.isNaN(value) ? 0 : Math.min(100, value);
}

export function DistributionRuleForm({
  mode,
  pockets,
  initialName = '',
  initialPercents = {},
  isSubmitting = false,
  submitError,
  onSubmit,
  onDelete,
}: DistributionRuleFormProps) {
  const { isDark } = useAppTheme();
  const [name, setName] = useState(initialName);
  const [percentInputs, setPercentInputs] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const pocket of pockets) {
      const value = initialPercents[pocket.id];
      if (value !== undefined && value > 0) {
        initial[pocket.id] = String(value);
      }
    }
    return initial;
  });
  const [nameError, setNameError] = useState<string | null>(null);

  const placeholderColor = isDark ? `${COLORS.white}66` : `${COLORS.ink}66`;

  const parsedItems = pockets.map((pocket) => ({
    pocketId: pocket.id,
    percent: parsePercent(percentInputs[pocket.id] ?? ''),
  }));
  const totalPercent = parsedItems.reduce((acc, item) => acc + item.percent, 0);
  const diff = 100 - totalPercent;
  const isValidPercent = totalPercent === 100;

  const handleSubmit = () => {
    const trimmedName = name.trim();
    if (trimmedName.length === 0) {
      setNameError(es.domainErrors.INVALID_RULE_NAME);
      return;
    }
    if (!isValidPercent) {
      return;
    }
    setNameError(null);
    void onSubmit({
      name: trimmedName,
      items: parsedItems.filter((item) => item.percent > 0),
    });
  };

  return (
    <View className="gap-5">
      <View className="gap-2">
        <Text tone="muted" variant="label">
          {es.rules.nameLabel}
        </Text>
        <TextInput
          accessibilityLabel={es.rules.nameLabel}
          className={`rounded-[18px] border bg-white/90 px-4 py-3.5 text-base text-ink dark:bg-surface/70 dark:text-white ${nameError ? 'border-scarlet' : 'border-ink/10 dark:border-white/15'}`}
          maxLength={40}
          onChangeText={(value) => {
            setName(value);
            if (nameError) {
              setNameError(null);
            }
          }}
          placeholder={es.rules.namePlaceholder}
          placeholderTextColor={placeholderColor}
          testID="rule-name-input"
          value={name}
        />
        {nameError ? (
          <Text testID="rule-name-error" tone="danger" variant="caption">
            {nameError}
          </Text>
        ) : null}
      </View>

      <View className="gap-2.5">
        <View className="flex-row items-center justify-between">
          <Text tone="muted" variant="label">
            {es.rules.percentsLabel}
          </Text>
          <View
            className={`flex-row items-center gap-1.5 rounded-full border px-3 py-1 ${isValidPercent ? 'border-blueberry/30 bg-blueberry/10 dark:border-sunglow/30 dark:bg-sunglow/15' : 'border-scarlet/35 bg-scarlet/15'}`}
            testID="rule-total-badge"
          >
            {isValidPercent ? (
              <CheckCircle2
                color={isDark ? COLORS.sunglow : COLORS.blueberry}
                size={13}
                strokeWidth={2.2}
              />
            ) : null}
            <Text tabular tone={isValidPercent ? 'accent' : 'danger'} variant="caption">
              {`${es.rules.totalLabel(totalPercent)} · ${
                isValidPercent
                  ? es.rules.exactPercent
                  : diff > 0
                    ? es.rules.missingPercent(diff)
                    : es.rules.excessPercent(Math.abs(diff))
              }`}
            </Text>
          </View>
        </View>

        <View className="gap-2.5">
          {pockets.map((pocket) => (
            <Card className="py-3" key={pocket.id} variant="glass">
              <View className="flex-row items-center gap-3">
                <PocketIcon color={pocket.color} icon={pocket.icon} size={18} />
                <Text className="flex-1" numberOfLines={1} variant="subtitle">
                  {pocket.name}
                </Text>
                <View className="flex-row items-center gap-1.5">
                  <TextInput
                    accessibilityLabel={`${pocket.name} %`}
                    className="w-20 rounded-xl border border-ink/10 bg-white px-3 py-2 text-right text-base font-semibold text-ink dark:border-white/15 dark:bg-ink/70 dark:text-white"
                    keyboardType="number-pad"
                    maxLength={3}
                    onChangeText={(value) =>
                      setPercentInputs((prev) => ({
                        ...prev,
                        [pocket.id]: value.replace(/[^0-9]/g, ''),
                      }))
                    }
                    placeholder="0"
                    placeholderTextColor={placeholderColor}
                    style={{ fontVariant: ['tabular-nums'] }}
                    testID={`rule-percent-input-${pocket.id}`}
                    value={percentInputs[pocket.id] ?? ''}
                  />
                  <Text tone="muted" variant="subtitle">
                    %
                  </Text>
                </View>
              </View>
            </Card>
          ))}
        </View>
      </View>

      {submitError ? (
        <View className="rounded-2xl border border-scarlet/30 bg-scarlet/15 px-4 py-3">
          <Text tone="danger" variant="caption">
            {submitError}
          </Text>
        </View>
      ) : null}

      <View className="gap-3">
        <Button
          disabled={!isValidPercent}
          fullWidth
          label={mode === 'create' ? es.rules.saveCreate : es.rules.saveEdit}
          loading={isSubmitting}
          onPress={handleSubmit}
          size="lg"
          testID="rule-submit-button"
          variant="primary"
        />
        {mode === 'edit' && onDelete ? (
          <Button
            disabled={isSubmitting}
            fullWidth
            label={es.rules.deleteAction}
            onPress={onDelete}
            testID="rule-delete-button"
            variant="danger"
          />
        ) : null}
      </View>
    </View>
  );
}
