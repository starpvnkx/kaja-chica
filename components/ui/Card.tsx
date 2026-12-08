import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { GRADIENTS } from '@/lib/theme';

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
  let content: ReactNode;

  if (variant === 'hero') {
    content = (
      <View className="relative overflow-hidden rounded-[28px] border border-white/20">
        <LinearGradient
          colors={[...GRADIENTS.hero]}
          end={{ x: 1, y: 1 }}
          start={{ x: 0, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
        <View
          className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-lime/15"
          pointerEvents="none"
        />
        <View
          className="absolute -bottom-12 -left-10 h-28 w-28 rounded-full bg-white/10"
          pointerEvents="none"
        />
        <View className="absolute inset-x-6 top-0 h-px bg-white/30" pointerEvents="none" />
        <View className={`p-5 ${className}`.trim()}>{children}</View>
      </View>
    );
  } else if (variant === 'glass') {
    content = (
      <View className="relative overflow-hidden rounded-[22px] border border-white/15 bg-navy/60">
        <BlurView
          blurMethod="dimezisBlurView"
          intensity={28}
          style={StyleSheet.absoluteFill}
          tint="dark"
        />
        <View className="absolute inset-x-5 top-0 h-px bg-white/20" pointerEvents="none" />
        <View className={`p-4 ${className}`.trim()}>{children}</View>
      </View>
    );
  } else {
    content = (
      <View className={`rounded-[22px] border border-white/10 bg-navy p-4 ${className}`.trim()}>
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
