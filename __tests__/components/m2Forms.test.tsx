import { fireEvent, render } from '@testing-library/react-native';

import { DistributionRuleForm } from '@/components/rules';
import { IncomeDistributor } from '@/components/transactions';
import { toCents } from '@/domain/money';
import type { DistributionRuleWithItems, Pocket } from '@/domain/types';

const POCKETS: readonly Pocket[] = [
  {
    id: 'p-food',
    name: 'Comida',
    icon: 'utensils',
    color: 'lime',
    budgetCents: toCents('5000'),
    period: 'monthly',
    carryOver: false,
    sortOrder: 0,
    archivedAt: null,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
    deletedAt: null,
  },
  {
    id: 'p-save',
    name: 'Ahorro',
    icon: 'piggy-bank',
    color: 'royal',
    budgetCents: toCents('3000'),
    period: 'monthly',
    carryOver: false,
    sortOrder: 1,
    archivedAt: null,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
    deletedAt: null,
  },
  {
    id: 'p-fun',
    name: 'Ocio',
    icon: 'sparkles',
    color: 'coral',
    budgetCents: toCents('2000'),
    period: 'monthly',
    carryOver: false,
    sortOrder: 2,
    archivedAt: null,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
    deletedAt: null,
  },
];

const RULES: readonly DistributionRuleWithItems[] = [
  {
    id: 'rule-1',
    name: 'Quincena',
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
    deletedAt: null,
    items: [
      { ruleId: 'rule-1', pocketId: 'p-food', percent: 50 },
      { ruleId: 'rule-1', pocketId: 'p-save', percent: 30 },
      { ruleId: 'rule-1', pocketId: 'p-fun', percent: 20 },
    ],
  },
];

describe('M2 IncomeDistributor & DistributionRuleForm', () => {
  it('saves general income directly without pocket allocations', async () => {
    const onSubmit = jest.fn();
    const { getByTestId } = await render(
      <IncomeDistributor onSubmit={onSubmit} pockets={POCKETS} rules={RULES} />,
    );

    await fireEvent.changeText(getByTestId('income-total-input'), '1500');
    await fireEvent.press(getByTestId('income-submit-button'));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0]?.[0]).toMatchObject({
      totalCents: 150000,
      allocations: [],
    });
  });

  it('blocks manual income save until allocations equal total exactly', async () => {
    const onSubmit = jest.fn();
    const { getByTestId } = await render(
      <IncomeDistributor onSubmit={onSubmit} pockets={POCKETS} rules={RULES} />,
    );

    await fireEvent.press(getByTestId('income-mode-manual'));
    await fireEvent.changeText(getByTestId('income-total-input'), '1000');
    await fireEvent.changeText(getByTestId('income-manual-input-p-food'), '600');
    await fireEvent.press(getByTestId('income-submit-button'));
    expect(onSubmit).not.toHaveBeenCalled();

    await fireEvent.changeText(getByTestId('income-manual-input-p-save'), '400');
    await fireEvent.press(getByTestId('income-submit-button'));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0]?.[0]).toMatchObject({
      totalCents: 100000,
      allocations: [
        { pocketId: 'p-food', amountCents: 60000 },
        { pocketId: 'p-save', amountCents: 40000 },
      ],
    });
  });

  it('applies a saved percentage rule and equal 3-way split accurately', async () => {
    const onSubmit = jest.fn();
    const { getByTestId } = await render(
      <IncomeDistributor onSubmit={onSubmit} pockets={POCKETS} rules={RULES} />,
    );

    await fireEvent.changeText(getByTestId('income-total-input'), '1000');
    await fireEvent.press(getByTestId('income-mode-rule'));
    await fireEvent.press(getByTestId('income-submit-button'));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0]?.[0].allocations).toEqual([
      { pocketId: 'p-food', amountCents: 50000 },
      { pocketId: 'p-save', amountCents: 30000 },
      { pocketId: 'p-fun', amountCents: 20000 },
    ]);

    await fireEvent.changeText(getByTestId('income-total-input'), '100');
    await fireEvent.press(getByTestId('income-mode-equal'));
    await fireEvent.press(getByTestId('income-submit-button'));

    expect(onSubmit).toHaveBeenCalledTimes(2);
    expect(onSubmit.mock.calls[1]?.[0].allocations).toEqual([
      { pocketId: 'p-food', amountCents: 3334 },
      { pocketId: 'p-save', amountCents: 3333 },
      { pocketId: 'p-fun', amountCents: 3333 },
    ]);
  });

  it('blocks DistributionRuleForm submit until percents sum to 100%', async () => {
    const onSubmit = jest.fn();
    const { getByTestId } = await render(
      <DistributionRuleForm mode="create" onSubmit={onSubmit} pockets={POCKETS} />,
    );

    await fireEvent.changeText(getByTestId('rule-name-input'), 'Mi Quincena');
    await fireEvent.changeText(getByTestId('rule-percent-input-p-food'), '50');
    await fireEvent.changeText(getByTestId('rule-percent-input-p-save'), '30');
    await fireEvent.press(getByTestId('rule-submit-button'));
    expect(onSubmit).not.toHaveBeenCalled();

    await fireEvent.changeText(getByTestId('rule-percent-input-p-fun'), '20');
    await fireEvent.press(getByTestId('rule-submit-button'));
    expect(onSubmit).toHaveBeenCalledWith({
      name: 'Mi Quincena',
      items: [
        { pocketId: 'p-food', percent: 50 },
        { pocketId: 'p-save', percent: 30 },
        { pocketId: 'p-fun', percent: 20 },
      ],
    });
  });
});
