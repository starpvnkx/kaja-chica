import { fireEvent, render } from '@testing-library/react-native';

import { Button, Card, HeroAmount, ProgressBar, Text, splitFormattedAmount } from '@/components/ui';
import { toCents } from '@/domain/money';

describe('components/ui primitives', () => {
  describe('Text', () => {
    it('renders children and enables tabular-nums automatically on hero and amount variants', async () => {
      const { getByText } = await render(
        <>
          <Text variant="hero">C$8,450.00</Text>
          <Text variant="amount">C$125.00</Text>
          <Text variant="body">Comida</Text>
        </>,
      );

      expect(getByText('C$8,450.00').props.style).toEqual(
        expect.arrayContaining([{ fontVariant: ['tabular-nums'] }]),
      );
      expect(getByText('C$125.00').props.style).toEqual(
        expect.arrayContaining([{ fontVariant: ['tabular-nums'] }]),
      );
      expect(getByText('Comida').props.style).not.toEqual(
        expect.arrayContaining([{ fontVariant: ['tabular-nums'] }]),
      );
    });
  });

  describe('Card', () => {
    it('renders default, glass, and hero variants and triggers onPress when interactive', async () => {
      const onPress = jest.fn();
      const { getByText, getByTestId } = await render(
        <>
          <Card variant="default">
            <Text>Tarjeta estándar</Text>
          </Card>
          <Card onPress={onPress} testID="interactive-card" variant="glass">
            <Text>Comida</Text>
          </Card>
          <Card testID="hero-card" variant="hero">
            <Text variant="hero">C$10,000.00</Text>
          </Card>
        </>,
      );

      expect(getByText('Tarjeta estándar')).toBeTruthy();
      expect(getByTestId('hero-card')).toBeTruthy();

      await fireEvent.press(getByTestId('interactive-card'));
      expect(onPress).toHaveBeenCalledTimes(1);
    });

    it('does not trigger onPress when disabled', async () => {
      const onPress = jest.fn();
      const { getByTestId } = await render(
        <Card disabled onPress={onPress} testID="disabled-card">
          <Text>Bloqueada</Text>
        </Card>,
      );

      await fireEvent.press(getByTestId('disabled-card'));
      expect(onPress).not.toHaveBeenCalled();
    });
  });

  describe('Button', () => {
    it('triggers onPress when enabled and blocks presses when disabled or loading', async () => {
      const onPress = jest.fn();
      const { getByText, getByTestId, rerender, queryByText } = await render(
        <Button label="Registrar gasto" onPress={onPress} testID="cta" />,
      );

      await fireEvent.press(getByText('Registrar gasto'));
      expect(onPress).toHaveBeenCalledTimes(1);

      await rerender(<Button disabled label="Registrar gasto" onPress={onPress} testID="cta" />);
      await fireEvent.press(getByTestId('cta'));
      expect(onPress).toHaveBeenCalledTimes(1);

      await rerender(<Button label="Registrar gasto" loading onPress={onPress} testID="cta" />);
      expect(getByTestId('button-loading-indicator')).toBeTruthy();
      expect(queryByText('Registrar gasto')).toBeNull();
      await fireEvent.press(getByTestId('cta'));
      expect(onPress).toHaveBeenCalledTimes(1);
    });
  });

  describe('ProgressBar', () => {
    it('clamps fill width to 0-100%, exposes accessibilityValue, and switches to scarlet when exceeded', async () => {
      const { getByTestId, rerender } = await render(
        <ProgressBar progress={0.45} testID="pocket-progress" />,
      );

      const bar = getByTestId('pocket-progress');
      const fill = getByTestId('pocket-progress-fill');

      expect(bar.props.accessibilityRole).toBe('progressbar');
      expect(bar.props.accessibilityValue).toEqual({ min: 0, max: 100, now: 45 });
      expect(fill.props.style).toMatchObject({ width: '45%' });
      expect(fill.props.className).toContain('bg-sunglow');

      await rerender(<ProgressBar progress={1.25} testID="pocket-progress" />);
      expect(getByTestId('pocket-progress').props.accessibilityValue).toEqual({
        min: 0,
        max: 100,
        now: 125,
      });
      expect(getByTestId('pocket-progress-fill').props.style).toMatchObject({ width: '100%' });
      expect(getByTestId('pocket-progress-fill').props.className).toContain('bg-scarlet');

      await rerender(<ProgressBar progress={-0.5} testID="pocket-progress" />);
      expect(getByTestId('pocket-progress-fill').props.style).toMatchObject({ width: '0%' });
    });
  });

  describe('HeroAmount', () => {
    it('splits integer and decimal parts cleanly for Apple Wallet-style formatting', async () => {
      expect(splitFormattedAmount('C$8,450.75')).toEqual({ whole: 'C$8,450', fraction: '.75' });
      expect(splitFormattedAmount('C$100')).toEqual({ whole: 'C$100', fraction: '' });

      const { getByTestId } = await render(
        <HeroAmount amountCents={toCents('8450.75')} testID="hero-amount" />,
      );
      expect(getByTestId('hero-amount').props.accessibilityLabel).toBe('C$8,450.75');
    });
  });
});
