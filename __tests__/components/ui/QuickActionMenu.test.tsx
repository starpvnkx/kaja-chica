import { fireEvent, render } from '@testing-library/react-native';

import { QuickActionMenu } from '@/components/ui';

describe('components/ui/QuickActionMenu', () => {
  it('invokes expense, income, pocket, and backdrop close handlers when visible', async () => {
    const onClose = jest.fn();
    const onSelectExpense = jest.fn();
    const onSelectIncome = jest.fn();
    const onSelectPocket = jest.fn();

    const { getByTestId } = await render(
      <QuickActionMenu
        bottomOffset={96}
        onClose={onClose}
        onSelectExpense={onSelectExpense}
        onSelectIncome={onSelectIncome}
        onSelectPocket={onSelectPocket}
        visible
      />,
    );

    await fireEvent.press(getByTestId('quick-action-expense'));
    expect(onSelectExpense).toHaveBeenCalledTimes(1);

    await fireEvent.press(getByTestId('quick-action-income'));
    expect(onSelectIncome).toHaveBeenCalledTimes(1);

    await fireEvent.press(getByTestId('quick-action-pocket'));
    expect(onSelectPocket).toHaveBeenCalledTimes(1);

    await fireEvent.press(getByTestId('quick-action-backdrop'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
