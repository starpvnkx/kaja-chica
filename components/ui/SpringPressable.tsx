import { useState } from 'react';
import { Animated, Pressable, type PressableProps } from 'react-native';

import { type HapticFeedbackType, triggerHaptic } from '@/lib/haptics';

export interface SpringPressableProps extends PressableProps {
  readonly scaleTo?: number;
  readonly haptic?: HapticFeedbackType;
  readonly className?: string;
}

export function SpringPressable({
  scaleTo = 0.97,
  haptic = 'none',
  onPressIn,
  onPressOut,
  onPress,
  disabled,
  className = '',
  style,
  children,
  ...rest
}: SpringPressableProps) {
  const [scale] = useState(() => new Animated.Value(1));

  const animateTo = (toValue: number) => {
    Animated.spring(scale, {
      toValue,
      useNativeDriver: true,
      speed: 45,
      bounciness: 4,
    }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        className={className}
        disabled={disabled}
        onPress={(event) => {
          if (haptic !== 'none') {
            triggerHaptic(haptic);
          }
          onPress?.(event);
        }}
        onPressIn={(event) => {
          animateTo(scaleTo);
          onPressIn?.(event);
        }}
        onPressOut={(event) => {
          animateTo(1);
          onPressOut?.(event);
        }}
        style={style}
        {...rest}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}
