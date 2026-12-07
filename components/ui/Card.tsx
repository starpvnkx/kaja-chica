import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { GRADIENTS } from '@/lib/theme';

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

const SURFACE_CLASSES: Record<Exclude<CardVariant, 'hero'>, string> = {
  default: 'rounded-2xl border border-white/10 bg-navy p-4',
  glass: 'rounded-2xl border border-white/10 bg-navy/70 p-4',
};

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
  const content =
    variant === 'hero' ? (
      <View
        className={`relative overflow-hidden rounded-3xl border border-white/15 ${className}`.trim()}
      >
        <LinearGradient
          colors={[...GRADIENTS.hero]}
          end={{ x: 1, y: 1 }}
          start={{ x: 0, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
        <View
          className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-lime/10"
          pointerEvents="none"
        />
        <View className="p-5">{children}</View>
      </View>
    ) : (
      <View className={`${SURFACE_CLASSES[variant]} ${className}`.trim()}>{children}</View>
    );

  if (onPress) {
    return (
      <Pressable
        accessibilityHint={accessibilityHint}
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        className={disabled ? 'opacity-50' : 'active:opacity-90'}
        disabled={disabled}
        onPress={onPress}
        testID={testID}
      >
        {content}
      </Pressable>
    );
  }

  return (
    <View accessibilityLabel={accessibilityLabel} testID={testID}>
      {content}
    </View>
  );
}
