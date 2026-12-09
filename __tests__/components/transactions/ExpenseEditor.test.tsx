import { fireEvent, render } from '@testing-library/react-native';

import { ExpenseEditor } from '@/components/transactions';
import { toCents } from '@/domain/money';
import type { Pocket } from '@/domain/types';
import { es } from '@/i18n/es';

const SAMPLE_POCKETS: readonly Pocket[] = [
  {
    id: 'p-food',
    name: 'Comida',
    icon: 'utensils',
    color: 'sunglow',
    budgetCents: toCents('4000'),
    period: 'monthly',
    carryOver: false,
    sortOrder: 0,
    archivedAt: null,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
    deletedAt: null,
  },
  {
    id: 'p-bus',
    name: 'Transporte',
    icon: 'bus',
    color: 'blueberry',
    budgetCents: toCents('1500'),
    period: 'monthly',
    carryOver: false,
    sortOrder: 1,
    archivedAt: null,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
    deletedAt: null,
  },
];

describe('components/transactions/ExpenseEditor', () => {
  it('blocks saving when amount is empty or 0 and displays a clear Spanish error', async () => {
    const onSubmit = jest.fn();
    const { getByTestId } = await render(
      <ExpenseEditor mode="create" onSubmit={onSubmit} pockets={SAMPLE_POCKETS} />,
    );

    await fireEvent.press(getByTestId('expense-submit-button'));
    expect(getByTestId('expense-error').props.children).toBe(
      es.domainErrors.AMOUNT_MUST_BE_POSITIVE,
    );
    expect(onSubmit).not.toHaveBeenCalled();

    await fireEvent.press(getByTestId('numpad-key-0'));
    await fireEvent.press(getByTestId('expense-submit-button'));
    expect(getByTestId('expense-error').props.children).toBe(
      es.domainErrors.AMOUNT_MUST_BE_POSITIVE,
    );
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('registers an expense with NumPad amount, selected pocket, previous day, and note', async () => {
    const onSubmit = jest.fn();
    const { getByTestId } = await render(
      <ExpenseEditor mode="create" onSubmit={onSubmit} pockets={SAMPLE_POCKETS} />,
    );

    await fireEvent.press(getByTestId('numpad-key-1'));
    await fireEvent.press(getByTestId('numpad-key-2'));
    await fireEvent.press(getByTestId('numpad-key-.'));
    await fireEvent.press(getByTestId('numpad-key-5'));
    await fireEvent.press(getByTestId('numpad-key-0'));
    await fireEvent.press(getByTestId('expense-pocket-chip-p-bus'));
    await fireEvent.press(getByTestId('expense-date-prev'));
    await fireEvent.changeText(getByTestId('expense-note-input'), 'Bus al trabajo');

    expect(getByTestId('expense-date-label').props.children).toBe(es.dates.yesterday);

    await fireEvent.press(getByTestId('expense-submit-button'));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0]?.[0]).toMatchObject({
      amountCents: 1250,
      pocketId: 'p-bus',
      note: 'Bus al trabajo',
    });
  });

  it('shows delete action in edit mode and invokes onDelete', async () => {
    const onSubmit = jest.fn();
    const onDelete = jest.fn();
    const { getByTestId } = await render(
      <ExpenseEditor
        initialAmount="150"
        initialNote="Almuerzo"
        initialPocketId="p-food"
        mode="edit"
        onDelete={onDelete}
        onSubmit={onSubmit}
        pockets={SAMPLE_POCKETS}
      />,
    );

    await fireEvent.press(getByTestId('expense-delete-button'));
    expect(onDelete).toHaveBeenCalledTimes(1);
  });
});
