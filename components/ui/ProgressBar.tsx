import { View } from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';
import { es } from '@/i18n/es';
import { COLORS } from '@/lib/theme';

export type ProgressBarSize = 'sm' | 'md';

export type ProgressBarTrackTone = 'dark' | 'hero';

export interface ProgressBarProps {
  readonly progress: number;
  readonly exceeded?: boolean;
  readonly warning?: boolean;
  readonly carryOverRatio?: number;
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
  warning = false,
  carryOverRatio = 0,
  size = 'md',
  trackTone = 'dark',
  className = '',
  testID,
  accessibilityLabel = es.ui.progress.defaultLabel,
}: ProgressBarProps) {
  const { isDark } = useAppTheme();
  const safeProgress = Number.isFinite(progress) ? Math.max(0, progress) : 0;
  const isExceeded = exceeded ?? safeProgress > 1;
  const isWarning = !isExceeded && warning;
  const rawPercent = Math.round(safeProgress * 100);
  const clampedPercent = Math.min(100, rawPercent);
  const safeCarryRatio = Number.isFinite(carryOverRatio)
    ? Math.min(1, Math.max(0, carryOverRatio))
    : 0;
  const carryPercent = Math.round(safeCarryRatio * 100);

  const fillColorClass = isExceeded
    ? 'bg-scarlet'
    : isWarning
      ? 'bg-beer'
      : trackTone === 'hero'
        ? 'bg-sunglow'
        : 'bg-blueberry dark:bg-sunglow';

  const glowColor = isExceeded
    ? COLORS.scarlet
    : isWarning
      ? COLORS.beer
      : trackTone === 'hero' || isDark
        ? COLORS.sunglow
        : COLORS.blueberry;

  return (
    <View
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: rawPercent }}
      className={`relative w-full overflow-hidden rounded-full ${SIZE_CLASSES[size]} ${TRACK_CLASSES[trackTone]} ${className}`.trim()}
      testID={testID}
    >
      {carryPercent > 0 ? (
        <View
          className="absolute bottom-0 right-0 top-0 rounded-r-full bg-mint/45 dark:bg-mint/40"
          style={{ width: `${carryPercent}%` }}
          testID={testID ? `${testID}-carry-over` : 'progress-bar-carry-over'}
        />
      ) : null}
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
