import { Text as RNText, type TextProps as RNTextProps } from 'react-native';

export type TextVariant = 'hero' | 'title' | 'subtitle' | 'body' | 'caption' | 'label' | 'amount';

export type TextTone =
  'default' | 'muted' | 'accent' | 'danger' | 'warning' | 'positive' | 'onPrimary' | 'onAccent';

export interface TextProps extends RNTextProps {
  readonly variant?: TextVariant;
  readonly tone?: TextTone;
  readonly tabular?: boolean;
  readonly className?: string;
}

const VARIANT_CLASSES: Record<TextVariant, string> = {
  hero: 'text-4xl font-bold tracking-tight',
  title: 'text-2xl font-bold tracking-tight',
  subtitle: 'text-base font-semibold',
  body: 'text-sm font-normal',
  caption: 'text-xs font-normal',
  label: 'text-xs font-semibold uppercase tracking-wider',
  amount: 'text-base font-semibold',
};

const TONE_CLASSES: Record<TextTone, string> = {
  default: 'text-ink dark:text-white',
  muted: 'text-ink/60 dark:text-white/70',
  accent: 'text-rose',
  danger: 'text-flame',
  warning: 'text-amber',
  positive: 'text-ink dark:text-volt',
  onPrimary: 'text-white',
  onAccent: 'text-ink',
};

const MAX_FONT_SCALE_BY_VARIANT: Record<TextVariant, number> = {
  hero: 1.3,
  title: 1.35,
  subtitle: 1.5,
  body: 1.6,
  caption: 1.5,
  label: 1.35,
  amount: 1.35,
};

export function Text({
  variant = 'body',
  tone = 'default',
  tabular,
  className = '',
  style,
  maxFontSizeMultiplier,
  ...rest
}: TextProps) {
  const useTabular = tabular ?? (variant === 'hero' || variant === 'amount');
  const composedClassName = `${VARIANT_CLASSES[variant]} ${TONE_CLASSES[tone]} ${className}`.trim();

  return (
    <RNText
      className={composedClassName}
      maxFontSizeMultiplier={maxFontSizeMultiplier ?? MAX_FONT_SCALE_BY_VARIANT[variant]}
      style={[useTabular ? { fontVariant: ['tabular-nums'] } : undefined, style]}
      {...rest}
    />
  );
}
