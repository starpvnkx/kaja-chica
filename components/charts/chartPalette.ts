import { COLORS } from '@/lib/theme';

export function getChartSliceColor(index: number, isDark: boolean): string {
  const palette: readonly string[] = [
    COLORS.rose,
    isDark ? COLORS.white : COLORS.ink,
    COLORS.volt,
    COLORS.amber,
    COLORS.flame,
    isDark ? `${COLORS.white}80` : `${COLORS.ink}80`,
  ];

  return palette[index % palette.length] ?? COLORS.rose;
}
