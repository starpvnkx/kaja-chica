import { fireEvent, render } from '@testing-library/react-native';

import {
  DonutChart,
  type DonutChartItem,
  PocketSpendingBars,
  type SpendingBarItem,
} from '@/components/charts';
import { toCents } from '@/domain/money';
import { useSettingsStore } from '@/stores/settingsStore';

const sampleDonutItems: readonly DonutChartItem[] = [
  {
    id: 'p-food',
    label: 'Comida',
    amountCents: toCents('1200'),
    share: 0.75,
    sharePercent: 75,
  },
  {
    id: 'p-bus',
    label: 'Transporte',
    amountCents: toCents('400'),
    share: 0.25,
    sharePercent: 25,
  },
];

const sampleBarItems: readonly SpendingBarItem[] = [
  {
    id: 'p-food',
    label: 'Comida',
    icon: 'utensils',
    amountCents: toCents('1200'),
    share: 0.75,
    sharePercent: 75,
  },
  {
    id: 'p-bus',
    label: 'Transporte',
    icon: 'bus',
    amountCents: toCents('400'),
    share: 0.25,
    sharePercent: 25,
  },
];

describe('components/charts', () => {
  beforeEach(() => {
    useSettingsStore.setState({ themePreference: 'dark', currencyCode: 'NIO', hydrated: true });
  });

  it('displays total in DonutChart by default and selected pocket exact amount when selected', async () => {
    const onSelect = jest.fn();
    const { getByTestId, rerender } = await render(
      <DonutChart
        items={sampleDonutItems}
        onSelect={onSelect}
        selectedId={null}
        totalCents={toCents('1600')}
      />,
    );

    expect(getByTestId('stats-donut-center-amount').props.children).toBe('C$1,600.00');

    await rerender(
      <DonutChart
        items={sampleDonutItems}
        onSelect={onSelect}
        selectedId="p-bus"
        totalCents={toCents('1600')}
      />,
    );

    expect(getByTestId('stats-donut-center-amount').props.children).toBe('C$400.00');

    await fireEvent.press(getByTestId('stats-donut-center'));
    expect(onSelect).toHaveBeenCalledWith(null);
  });

  it('allows tapping a bar in PocketSpendingBars to reveal exact amount and respects USD conversion', async () => {
    useSettingsStore.setState({ currencyCode: 'USD' });
    const onSelect = jest.fn();
    const { getByTestId, queryByTestId, rerender } = await render(
      <PocketSpendingBars items={sampleBarItems} onSelect={onSelect} selectedId={null} />,
    );

    // 1,200 NIO / 36.62 = $32.77
    expect(getByTestId('stats-bar-amount-p-food').props.children).toBe('$32.77');
    expect(queryByTestId('stats-selected-detail')).toBeNull();

    await fireEvent.press(getByTestId('stats-bar-p-food'));
    expect(onSelect).toHaveBeenCalledWith('p-food');

    await rerender(
      <PocketSpendingBars items={sampleBarItems} onSelect={onSelect} selectedId="p-food" />,
    );

    expect(getByTestId('stats-selected-amount').props.children).toBe('$32.77');
  });
});
