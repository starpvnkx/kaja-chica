import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';
import { COLORS, GRADIENTS } from '@/lib/theme';

import { GlassBackdrop } from './GlassBackdrop';
import { SpringPressable } from './SpringPressable';

export type CardVariant = 'default' | 'glass' | 'hero';

export interface CardProps {
  readonly children: ReactNode;
  readonly variant?: CardVariant;
  readonly onPress?: () => void;
  readonly disabled?: boolean;
  readonly className?: string;
  readonly testID?: string;
  readonly accessibilityLabel?: string;
  readonly accessibilityHint?: string;
}

export function Card({
  children,
  variant = 'glass',
  onPress,
  disabled = false,
  className = '',
  testID,
  accessibilityLabel,
  accessibilityHint,
}: CardProps) {
  const { isDark } = useAppTheme();

  let content: ReactNode;

  if (variant === 'hero') {
    content = (
      <View
        className="relative overflow-hidden rounded-[28px] border border-sunglow/35 dark:border-sunglow/25"
        style={
          !isDark
            ? {
                shadowColor: COLORS.ink,
                shadowOffset: { width: 0, height: 12 },
                shadowOpacity: 0.26,
                shadowRadius: 20,
                elevation: 10,
              }
            : undefined
        }
      >
        <LinearGradient
          colors={isDark ? [...GRADIENTS.hero] : [...GRADIENTS.heroLight]}
          end={{ x: 1, y: 1 }}
          start={{ x: 0, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
        <View
          className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-sunglow/20"
          pointerEvents="none"
        />
        <View
          className="absolute -bottom-12 -left-10 h-28 w-28 rounded-full bg-white/10"
          pointerEvents="none"
        />
        <View className="absolute inset-x-8 top-0 h-px bg-sunglow/55" pointerEvents="none" />
        <View className={`p-5 ${className}`.trim()}>{children}</View>
      </View>
    );
  } else if (variant === 'glass') {
    content = (
      <View
        className="relative overflow-hidden rounded-[22px] border border-ink/10 bg-white/90 dark:border-white/15 dark:bg-surface/60"
        style={
          !isDark
            ? {
                shadowColor: COLORS.ink,
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.06,
                shadowRadius: 12,
                elevation: 2,
              }
            : undefined
        }
      >
        <GlassBackdrop intensity={28} />
        <View
          className="absolute inset-x-5 top-0 h-px bg-white dark:bg-white/20"
          pointerEvents="none"
        />
        <View className={`p-4 ${className}`.trim()}>{children}</View>
      </View>
    );
  } else {
    content = (
      <View
        className={`rounded-[22px] border border-ink/10 bg-white p-4 dark:border-white/10 dark:bg-surface ${className}`.trim()}
      >
        {children}
      </View>
    );
  }

  if (onPress) {
    return (
      <SpringPressable
        accessibilityHint={accessibilityHint}
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        className={disabled ? 'opacity-50' : ''}
        disabled={disabled}
        haptic="light"
        onPress={onPress}
        scaleTo={0.98}
        testID={testID}
      >
        {content}
      </SpringPressable>
    );
  }

  return (
    <View accessibilityLabel={accessibilityLabel} testID={testID}>
      {content}
    </View>
  );
}
