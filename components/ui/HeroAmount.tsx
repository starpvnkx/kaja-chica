import { Text as RNText, View } from 'react-native';

import { type Cents, formatMoney } from '@/domain/money';

export type HeroAmountTone = 'default' | 'muted' | 'accent' | 'danger';

export interface HeroAmountProps {
  readonly amountCents?: Cents;
  readonly formattedText?: string;
  readonly tone?: HeroAmountTone;
  readonly onDark?: boolean;
  readonly centered?: boolean;
  readonly className?: string;
  readonly testID?: string;
}

const ADAPTIVE_WHOLE_CLASSES: Record<HeroAmountTone, string> = {
  default: 'text-ink dark:text-white',
  muted: 'text-ink/40 dark:text-white/50',
  accent: 'text-blueberry dark:text-sunglow',
  danger: 'text-scarlet',
};

const ADAPTIVE_FRACTION_CLASSES: Record<HeroAmountTone, string> = {
  default: 'text-ink/50 dark:text-white/60',
  muted: 'text-ink/30 dark:text-white/35',
  accent: 'text-blueberry/70 dark:text-sunglow/70',
  danger: 'text-scarlet/70',
};

const ON_DARK_WHOLE_CLASSES: Record<HeroAmountTone, string> = {
  default: 'text-white',
  muted: 'text-white/50',
  accent: 'text-sunglow',
  danger: 'text-scarlet',
};

const ON_DARK_FRACTION_CLASSES: Record<HeroAmountTone, string> = {
  default: 'text-white/60',
  muted: 'text-white/35',
  accent: 'text-sunglow/70',
  danger: 'text-scarlet/70',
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
  onDark = false,
  centered = false,
  className = '',
  testID,
}: HeroAmountProps) {
  const raw = formattedText ?? (amountCents !== undefined ? formatMoney(amountCents) : 'C$0.00');
  const { whole, fraction } = splitFormattedAmount(raw);
  const wholeClass = onDark ? ON_DARK_WHOLE_CLASSES[tone] : ADAPTIVE_WHOLE_CLASSES[tone];
  const fractionClass = onDark ? ON_DARK_FRACTION_CLASSES[tone] : ADAPTIVE_FRACTION_CLASSES[tone];

  return (
    <View
      className={`flex-row items-baseline ${centered ? 'justify-center' : ''} ${className}`.trim()}
    >
      <RNText
        accessibilityLabel={raw}
        className={`text-[38px] font-bold tracking-tight ${wholeClass}`}
        style={{ fontVariant: ['tabular-nums'] }}
        testID={testID}
      >
        {whole}
        {fraction ? (
          <RNText
            className={`text-[24px] font-semibold tracking-tight ${fractionClass}`}
            style={{ fontVariant: ['tabular-nums'] }}
          >
            {fraction}
          </RNText>
        ) : null}
      </RNText>
    </View>
  );
}
