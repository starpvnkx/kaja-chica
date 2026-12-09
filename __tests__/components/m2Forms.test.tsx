import { fireEvent, render } from '@testing-library/react-native';

import { DistributionRuleForm } from '@/components/rules';
import { IncomeDistributor, TransferForm } from '@/components/transactions';
import { toCents } from '@/domain/money';
import type { DistributionRuleWithItems, Pocket } from '@/domain/types';

const POCKETS: readonly Pocket[] = [
  {
    id: 'p-food',
    name: 'Comida',
    icon: 'utensils',
    color: 'sunglow',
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
    color: 'blueberry',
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
    color: 'beer',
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
  it('blocks general income submit when amount is empty or zero, and submits when positive', async () => {
    const onSubmit = jest.fn();
    const { getByTestId } = await render(
      <IncomeDistributor onSubmit={onSubmit} pockets={POCKETS} rules={RULES} />,
    );

    await fireEvent.press(getByTestId('income-submit-button'));
    expect(onSubmit).not.toHaveBeenCalled();

    await fireEvent.changeText(getByTestId('income-total-input'), '1500');
    await fireEvent.changeText(getByTestId('income-note-input'), 'Quincena');
    await fireEvent.press(getByTestId('income-submit-button'));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0]?.[0]).toMatchObject({
      totalCents: 150000,
      allocations: [],
      note: 'Quincena',
    });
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

  it('blocks TransferForm when origin equals destination and submits when distinct', async () => {
    const onSubmit = jest.fn();
    const { getByTestId } = await render(<TransferForm onSubmit={onSubmit} pockets={POCKETS} />);

    await fireEvent.changeText(getByTestId('transfer-amount-input'), '30');
    await fireEvent.press(getByTestId('transfer-to-p-food'));
    await fireEvent.press(getByTestId('transfer-submit-button'));
    expect(onSubmit).not.toHaveBeenCalled();

    await fireEvent.press(getByTestId('transfer-to-p-save'));
    await fireEvent.press(getByTestId('transfer-submit-button'));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0]?.[0]).toMatchObject({
      amountCents: 3000,
      fromPocketId: 'p-food',
      toPocketId: 'p-save',
    });
  });
});
