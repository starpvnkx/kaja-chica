import { Text as RNText, View } from 'react-native';

import { type Cents, formatMoney } from '@/domain/money';

export type HeroAmountTone = 'default' | 'muted' | 'accent' | 'danger';

export interface HeroAmountProps {
  readonly amountCents?: Cents;
  readonly formattedText?: string;
  readonly tone?: HeroAmountTone;
  readonly centered?: boolean;
  readonly className?: string;
  readonly testID?: string;
}

const WHOLE_TONE_CLASSES: Record<HeroAmountTone, string> = {
  default: 'text-white',
  muted: 'text-white/50',
  accent: 'text-lime',
  danger: 'text-coral',
};

const FRACTION_TONE_CLASSES: Record<HeroAmountTone, string> = {
  default: 'text-white/60',
  muted: 'text-white/35',
  accent: 'text-lime/70',
  danger: 'text-coral/70',
};

export function splitFormattedAmount(formatted: string): {
  readonly whole: string;
  readonly fraction: string;
} {
  const dotIndex = formatted.lastIndexOf('.');
  if (dotIndex === -1) {
    return { whole: formatted, fraction: '' };
  }
  return {
    whole: formatted.slice(0, dotIndex),
    fraction: formatted.slice(dotIndex),
  };
}

export function HeroAmount({
  amountCents,
  formattedText,
  tone = 'default',
  centered = false,
  className = '',
  testID,
}: HeroAmountProps) {
  const raw = formattedText ?? (amountCents !== undefined ? formatMoney(amountCents) : 'C$0.00');
  const { whole, fraction } = splitFormattedAmount(raw);

  return (
    <View
      className={`flex-row items-baseline ${centered ? 'justify-center' : ''} ${className}`.trim()}
    >
      <RNText
        accessibilityLabel={raw}
        className={`text-[38px] font-bold tracking-tight ${WHOLE_TONE_CLASSES[tone]}`}
        style={{ fontVariant: ['tabular-nums'] }}
        testID={testID}
      >
        {whole}
        {fraction ? (
          <RNText
            className={`text-[24px] font-semibold tracking-tight ${FRACTION_TONE_CLASSES[tone]}`}
            style={{ fontVariant: ['tabular-nums'] }}
          >
            {fraction}
          </RNText>
        ) : null}
      </RNText>
    </View>
  );
}
