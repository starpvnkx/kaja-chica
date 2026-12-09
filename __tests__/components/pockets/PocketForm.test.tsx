import { fireEvent, render, waitFor } from '@testing-library/react-native';

import { PocketForm } from '@/components/pockets';
import { es } from '@/i18n/es';

describe('components/pockets/PocketForm', () => {
  it('shows inline Spanish validation errors for empty name and negative budget', async () => {
    const onSubmit = jest.fn();
    const { getByTestId, findByTestId } = await render(
      <PocketForm mode="create" onSubmit={onSubmit} />,
    );

    await fireEvent.changeText(getByTestId('pocket-budget-input'), '-50');
    await fireEvent.press(getByTestId('pocket-submit-button'));

    const nameError = await findByTestId('pocket-name-error');
    const budgetError = await findByTestId('pocket-budget-error');

    expect(nameError.props.children).toBe(es.domainErrors.INVALID_POCKET_NAME);
    expect(budgetError.props.children).toBe(es.domainErrors.INVALID_BUDGET);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits valid pocket values with chosen period, color, and icon', async () => {
    const onSubmit = jest.fn();
    const { getByTestId } = await render(<PocketForm mode="create" onSubmit={onSubmit} />);

    await fireEvent.changeText(getByTestId('pocket-name-input'), 'Transporte');
    await fireEvent.changeText(getByTestId('pocket-budget-input'), '1500.50');
    await fireEvent.press(getByTestId('pocket-period-weekly'));
    await fireEvent.press(getByTestId('pocket-color-blueberry'));
    await fireEvent.press(getByTestId('pocket-icon-bus'));
    await fireEvent.press(getByTestId('pocket-submit-button'));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });

    expect(onSubmit.mock.calls[0]?.[0]).toEqual({
      name: 'Transporte',
      budgetInput: '1500.50',
      period: 'weekly',
      color: 'blueberry',
      icon: 'bus',
      carryOver: false,
    });
  });

  it('toggles carryOver and submits updated value', async () => {
    const onSubmit = jest.fn();
    const { getByTestId } = await render(<PocketForm mode="create" onSubmit={onSubmit} />);

    await fireEvent.changeText(getByTestId('pocket-name-input'), 'Comida');
    await fireEvent.changeText(getByTestId('pocket-budget-input'), '2000');
    await fireEvent(getByTestId('pocket-carry-over-switch'), 'valueChange', true);
    await fireEvent.press(getByTestId('pocket-submit-button'));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0]?.[0]).toMatchObject({
      name: 'Comida',
      carryOver: true,
    });
  });

  it('renders archive and delete actions in edit mode', async () => {
    const onSubmit = jest.fn();
    const onArchive = jest.fn();
    const onDelete = jest.fn();
    const { getByTestId } = await render(
      <PocketForm
        defaultValues={{
          name: 'Comida',
          budgetInput: '4000.00',
          icon: 'utensils',
          color: 'sunglow',
          period: 'monthly',
        }}
        mode="edit"
        onArchive={onArchive}
        onDelete={onDelete}
        onSubmit={onSubmit}
      />,
    );

    await fireEvent.press(getByTestId('pocket-archive-button'));
    await fireEvent.press(getByTestId('pocket-delete-button'));

    expect(onArchive).toHaveBeenCalledTimes(1);
    expect(onDelete).toHaveBeenCalledTimes(1);
  });
});
