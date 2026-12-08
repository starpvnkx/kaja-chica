import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Platform, StyleSheet } from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';
import { GRADIENTS } from '@/lib/theme';

export interface GlassBackdropProps {
  readonly intensity?: number;
}

export function GlassBackdrop({ intensity = 30 }: GlassBackdropProps) {
  const { isDark } = useAppTheme();

  if (Platform.OS === 'ios') {
    return (
      <BlurView
        intensity={intensity}
        style={StyleSheet.absoluteFill}
        tint={isDark ? 'dark' : 'light'}
      />
    );
  }

  return (
    <LinearGradient
      colors={isDark ? [...GRADIENTS.glassDarkSheen] : [...GRADIENTS.glassLightSheen]}
      end={{ x: 0, y: 1 }}
      pointerEvents="none"
      start={{ x: 0, y: 0 }}
      style={StyleSheet.absoluteFill}
    />
  );
}
