import { fireEvent, render } from '@testing-library/react-native';

import {
  DonutChart,
  type DonutChartItem,
  MonthlyTrendChart,
  type MonthlyTrendBarItem,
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

  it('renders 6-month trend bars and reveals exact selected month amount on tap', async () => {
    const trendItems: readonly MonthlyTrendBarItem[] = [
      {
        monthKey: '2026-07',
        year: 2026,
        monthIndex: 6,
        spentCents: toCents('0'),
        isCurrentMonth: false,
      },
      {
        monthKey: '2026-08',
        year: 2026,
        monthIndex: 7,
        spentCents: toCents('500'),
        isCurrentMonth: false,
      },
      {
        monthKey: '2026-09',
        year: 2026,
        monthIndex: 8,
        spentCents: toCents('1200'),
        isCurrentMonth: false,
      },
      {
        monthKey: '2026-10',
        year: 2026,
        monthIndex: 9,
        spentCents: toCents('800'),
        isCurrentMonth: false,
      },
      {
        monthKey: '2026-11',
        year: 2026,
        monthIndex: 10,
        spentCents: toCents('1500'),
        isCurrentMonth: false,
      },
      {
        monthKey: '2026-12',
        year: 2026,
        monthIndex: 11,
        spentCents: toCents('2000'),
        isCurrentMonth: true,
      },
    ];
    const onSelectMonth = jest.fn();

    const { getByTestId, rerender } = await render(
      <MonthlyTrendChart
        items={trendItems}
        onSelectMonth={onSelectMonth}
        selectedMonthKey={null}
        totalCents={toCents('6000')}
      />,
    );

    expect(getByTestId('stats-month-selected-amount').props.children).toBe('C$6,000.00');

    await fireEvent.press(getByTestId('stats-month-bar-2026-09'));
    expect(onSelectMonth).toHaveBeenCalledWith('2026-09');

    await rerender(
      <MonthlyTrendChart
        items={trendItems}
        onSelectMonth={onSelectMonth}
        selectedMonthKey="2026-09"
        totalCents={toCents('6000')}
      />,
    );

    expect(getByTestId('stats-month-selected-label').props.children).toBe('Sep 2026');
    expect(getByTestId('stats-month-selected-amount').props.children).toBe('C$1,200.00');
  });
});
