import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';

import { es } from '@/i18n/es';
import { COLORS } from '@/lib/theme';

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
  primary: 'bg-royal active:opacity-90',
  secondary: 'border border-white/10 bg-navy/70 active:bg-navy',
  danger: 'border border-coral/30 bg-coral/15 active:opacity-85',
  ghost: 'bg-transparent active:bg-white/10',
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
  const isDisabled = disabled || loading;
  const spinnerColor = variant === 'danger' ? COLORS.coral : COLORS.white;

  return (
    <Pressable
      accessibilityLabel={loading ? es.ui.loadingLabel : (accessibilityLabel ?? label)}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      className={`flex-row items-center justify-center rounded-2xl ${SIZE_CLASSES[size]} ${CONTAINER_CLASSES[variant]} ${fullWidth ? 'w-full' : ''} ${isDisabled ? 'opacity-50' : ''} ${className}`.trim()}
      disabled={isDisabled}
      onPress={onPress}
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
    </Pressable>
  );
}
