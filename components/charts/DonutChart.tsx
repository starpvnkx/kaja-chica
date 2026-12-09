import { Pressable, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';

import { Text } from '@/components/ui';
import type { Cents } from '@/domain/money';
import { useAppTheme } from '@/hooks/useAppTheme';
import { useFormatMoney } from '@/hooks/useCurrency';
import { es } from '@/i18n/es';
import { triggerHaptic } from '@/lib/haptics';
import { COLORS } from '@/lib/theme';

import { getChartSliceColor } from './chartPalette';

export interface DonutChartItem {
  readonly id: string;
  readonly label: string;
  readonly amountCents: Cents;
  readonly share: number;
  readonly sharePercent: number;
}

export interface DonutChartProps {
  readonly items: readonly DonutChartItem[];
  readonly totalCents: Cents;
  readonly selectedId: string | null;
  readonly onSelect: (id: string | null) => void;
  readonly size?: number;
  readonly strokeWidth?: number;
}

export function DonutChart({
  items,
  totalCents,
  selectedId,
  onSelect,
  size = 204,
  strokeWidth = 22,
}: DonutChartProps) {
  const { isDark } = useAppTheme();
  const formatMoney = useFormatMoney();

  const center = size / 2;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const gapLength = items.length > 1 ? 4 : 0;

  const selectedItem = selectedId ? items.find((item) => item.id === selectedId) : undefined;
  const trackColor = isDark ? `${COLORS.white}14` : `${COLORS.ink}12`;

  const segments = items.reduce<{
    readonly segments: readonly {
      readonly item: DonutChartItem;
      readonly color: string;
      readonly segmentLength: number;
      readonly dashOffset: number;
      readonly isSelected: boolean;
    }[];
    readonly offset: number;
  }>(
    (acc, item, index) => {
      const rawLength = item.share * circumference;
      const segmentLength = Math.max(0, rawLength - gapLength);
      const dashOffset = -acc.offset;

      return {
        offset: acc.offset + rawLength,
        segments: [
          ...acc.segments,
          {
            item,
            color: getChartSliceColor(index, isDark),
            segmentLength,
            dashOffset,
            isSelected: selectedId === item.id,
          },
        ],
      };
    },
    { segments: [], offset: 0 },
  ).segments;

  const handleSelectSlice = (id: string) => {
    triggerHaptic('selection');
    onSelect(selectedId === id ? null : id);
  };

  return (
    <View
      accessibilityLabel={es.stats.donutA11y}
      className="items-center justify-center"
      testID="stats-donut-chart"
    >
      <View style={{ width: size, height: size }}>
        <Svg height={size} viewBox={`0 0 ${size} ${size}`} width={size}>
          <Circle
            cx={center}
            cy={center}
            fill="none"
            r={radius}
            stroke={trackColor}
            strokeWidth={strokeWidth}
          />
          <G origin={`${center}, ${center}`} rotation={-90}>
            {segments.map(({ item, color, segmentLength, dashOffset, isSelected }) => {
              const isDimmed = selectedId !== null && !isSelected;
              return (
                <Circle
                  cx={center}
                  cy={center}
                  fill="none"
                  key={item.id}
                  onPress={() => handleSelectSlice(item.id)}
                  opacity={isDimmed ? 0.28 : 1}
                  r={radius}
                  stroke={color}
                  strokeDasharray={`${segmentLength} ${circumference}`}
                  strokeDashoffset={dashOffset}
                  strokeLinecap="butt"
                  strokeWidth={isSelected ? strokeWidth + 3 : strokeWidth}
                  testID={`stats-donut-slice-${item.id}`}
                />
              );
            })}
          </G>
        </Svg>

        <Pressable
          accessibilityRole="button"
          className="absolute inset-0 items-center justify-center px-8"
          onPress={() => {
            if (selectedId !== null) {
              triggerHaptic('selection');
              onSelect(null);
            }
          }}
          testID="stats-donut-center"
        >
          <Text className="text-center" numberOfLines={1} tone="muted" variant="caption">
            {selectedItem ? selectedItem.label : es.stats.totalSpentLabel}
          </Text>
          <Text
            adjustsFontSizeToFit
            className="mt-1 text-center font-bold"
            numberOfLines={1}
            style={{ fontVariant: ['tabular-nums'] }}
            testID="stats-donut-center-amount"
            variant="title"
          >
            {formatMoney(selectedItem ? selectedItem.amountCents : totalCents)}
          </Text>
          {selectedItem ? (
            <Text className="mt-0.5 text-center" tone="accent" variant="caption">
              {es.stats.shareOfTotal(selectedItem.sharePercent)}
            </Text>
          ) : null}
        </Pressable>
      </View>
    </View>
  );
}
