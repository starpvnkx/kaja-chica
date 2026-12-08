import { View } from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';
import { es } from '@/i18n/es';
import { COLORS } from '@/lib/theme';

export type ProgressBarSize = 'sm' | 'md';

export type ProgressBarTrackTone = 'dark' | 'hero';

export interface ProgressBarProps {
  readonly progress: number;
  readonly exceeded?: boolean;
  readonly size?: ProgressBarSize;
  readonly trackTone?: ProgressBarTrackTone;
  readonly className?: string;
  readonly testID?: string;
  readonly accessibilityLabel?: string;
}

const SIZE_CLASSES: Record<ProgressBarSize, string> = {
  sm: 'h-2',
  md: 'h-2.5',
};

const TRACK_CLASSES: Record<ProgressBarTrackTone, string> = {
  dark: 'bg-ink/10 dark:bg-ink/75',
  hero: 'bg-ink/40',
};

export function ProgressBar({
  progress,
  exceeded,
  size = 'md',
  trackTone = 'dark',
  className = '',
  testID,
  accessibilityLabel = es.ui.progress.defaultLabel,
}: ProgressBarProps) {
  const { isDark } = useAppTheme();
  const safeProgress = Number.isFinite(progress) ? Math.max(0, progress) : 0;
  const isExceeded = exceeded ?? safeProgress > 1;
  const rawPercent = Math.round(safeProgress * 100);
  const clampedPercent = Math.min(100, rawPercent);

  const fillColorClass = isExceeded
    ? 'bg-coral'
    : trackTone === 'hero'
      ? 'bg-lime'
      : 'bg-royal dark:bg-lime';

  const glowColor = isExceeded
    ? COLORS.coral
    : trackTone === 'hero' || isDark
      ? COLORS.lime
      : COLORS.royal;

  return (
    <View
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: rawPercent }}
      className={`w-full overflow-hidden rounded-full ${SIZE_CLASSES[size]} ${TRACK_CLASSES[trackTone]} ${className}`.trim()}
      testID={testID}
    >
      <View
        className={`h-full rounded-full ${fillColorClass}`}
        style={{
          width: `${clampedPercent}%`,
          shadowColor: glowColor,
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 0.4,
          shadowRadius: 6,
        }}
        testID={testID ? `${testID}-fill` : 'progress-bar-fill'}
      />
    </View>
  );
}
