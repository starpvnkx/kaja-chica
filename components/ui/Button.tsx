import type { ReactNode } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';
import { es } from '@/i18n/es';
import { COLORS } from '@/lib/theme';

import { SpringPressable } from './SpringPressable';
import { Text, type TextTone } from './Text';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';

export type ButtonSize = 'md' | 'lg';

export interface ButtonProps {
  readonly label: string;
  readonly onPress?: () => void;
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
  readonly fullWidth?: boolean;
  readonly loading?: boolean;
  readonly disabled?: boolean;
  readonly leftIcon?: ReactNode;
  readonly className?: string;
  readonly testID?: string;
  readonly accessibilityLabel?: string;
}

const CONTAINER_CLASSES: Record<ButtonVariant, string> = {
  primary: 'border border-white/20 bg-blueberry',
  secondary: 'border border-ink/15 bg-white/90 dark:border-white/15 dark:bg-surface/75',
  danger: 'border border-scarlet/35 bg-scarlet/15',
  ghost: 'bg-transparent',
};

const LABEL_TONES: Record<ButtonVariant, TextTone> = {
  primary: 'onPrimary',
  secondary: 'default',
  danger: 'danger',
  ghost: 'default',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  md: 'min-h-[48px] px-5',
  lg: 'min-h-[54px] px-6',
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  loading = false,
  disabled = false,
  leftIcon,
  className = '',
  testID,
  accessibilityLabel,
}: ButtonProps) {
  const { isDark } = useAppTheme();
  const isDisabled = disabled || loading;
  const spinnerColor =
    variant === 'danger'
      ? COLORS.scarlet
      : variant === 'primary'
        ? COLORS.white
        : isDark
          ? COLORS.white
          : COLORS.ink;

  return (
    <SpringPressable
      accessibilityLabel={loading ? es.ui.loadingLabel : (accessibilityLabel ?? label)}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      className={`flex-row items-center justify-center rounded-[18px] ${SIZE_CLASSES[size]} ${CONTAINER_CLASSES[variant]} ${fullWidth ? 'w-full' : ''} ${isDisabled ? 'opacity-50' : ''} ${className}`.trim()}
      disabled={isDisabled}
      haptic="light"
      onPress={onPress}
      scaleTo={0.97}
      style={
        variant === 'primary' && !isDisabled
          ? {
              shadowColor: COLORS.blueberry,
              shadowOffset: { width: 0, height: 6 },
              shadowOpacity: 0.35,
              shadowRadius: 12,
              elevation: 6,
            }
          : undefined
      }
      testID={testID}
    >
      {loading ? (
        <ActivityIndicator color={spinnerColor} size="small" testID="button-loading-indicator" />
      ) : (
        <View className="flex-row items-center justify-center gap-2">
          {leftIcon}
          <Text tone={LABEL_TONES[variant]} variant="subtitle">
            {label}
          </Text>
        </View>
      )}
    </SpringPressable>
  );
}
