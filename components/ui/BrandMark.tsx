import Svg, { Circle, Line, Path } from 'react-native-svg';

import { useAppTheme } from '@/hooks/useAppTheme';
import { COLORS } from '@/lib/theme';

export type BrandMarkVariant = 'auto' | 'ink' | 'rose' | 'light';

export interface BrandMarkProps {
  readonly size?: number;
  readonly variant?: BrandMarkVariant;
  readonly testID?: string;
}

export function BrandMark({ size = 28, variant = 'auto', testID }: BrandMarkProps) {
  const { isDark } = useAppTheme();
  const resolvedVariant = variant === 'auto' ? (isDark ? 'ink' : 'light') : variant;

  const receiptColor = resolvedVariant === 'light' ? COLORS.ink : COLORS.white;
  const glyphColor =
    resolvedVariant === 'rose'
      ? COLORS.rose
      : resolvedVariant === 'light'
        ? COLORS.white
        : COLORS.ink;
  const cutoutColor =
    resolvedVariant === 'rose'
      ? COLORS.rose
      : resolvedVariant === 'light'
        ? COLORS.white
        : COLORS.ink;
  const coinColor =
    resolvedVariant === 'ink'
      ? COLORS.volt
      : resolvedVariant === 'rose'
        ? COLORS.white
        : COLORS.rose;

  return (
    <Svg
      accessibilityElementsHidden
      height={size}
      importantForAccessibility="no-hide-descendants"
      testID={testID}
      viewBox="0 0 64 64"
      width={size}
    >
      {/* El recibo body with rounded top and 4 serrated bottom teeth */}
      <Path
        d="M14 9 C14 6.8 15.8 5 18 5 L46 5 C48.2 5 50 6.8 50 9 L50 51.5 L45.5 57.5 L41 51.5 L36.5 57.5 L32 51.5 L27.5 57.5 L23 51.5 L18.5 57.5 L14 51.5 Z"
        fill={receiptColor}
      />
      {/* Rounded geometric K header */}
      <Line
        stroke={glyphColor}
        strokeLinecap="round"
        strokeWidth={5.2}
        x1="25"
        x2="25"
        y1="14.5"
        y2="32.5"
      />
      <Line
        stroke={glyphColor}
        strokeLinecap="round"
        strokeWidth={5.2}
        x1="26"
        x2="39"
        y1="23.5"
        y2="14.5"
      />
      <Line
        stroke={glyphColor}
        strokeLinecap="round"
        strokeWidth={5.2}
        x1="29"
        x2="39"
        y1="24.5"
        y2="32.5"
      />
      {/* Receipt lines */}
      <Line
        stroke={glyphColor}
        strokeLinecap="round"
        strokeWidth={3.2}
        x1="23.5"
        x2="39"
        y1="40.5"
        y2="40.5"
      />
      <Line
        stroke={glyphColor}
        strokeLinecap="round"
        strokeWidth={3.2}
        x1="23.5"
        x2="33.5"
        y1="46.5"
        y2="46.5"
      />
      {/* Corner coin cutout & fill */}
      <Circle cx="49" cy="48" fill={cutoutColor} r="10.8" />
      <Circle cx="49" cy="48" fill={coinColor} r="7.5" />
    </Svg>
  );
}
