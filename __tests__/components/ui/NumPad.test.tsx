import { fireEvent, render } from '@testing-library/react-native';

import { NumPad, applyNumPadKey } from '@/components/ui';

describe('components/ui/NumPad', () => {
  describe('applyNumPadKey', () => {
    it('builds valid numeric inputs up to two decimals', () => {
      let value = '';
      value = applyNumPadKey(value, '1');
      value = applyNumPadKey(value, '2');
      value = applyNumPadKey(value, '.');
      value = applyNumPadKey(value, '5');
      value = applyNumPadKey(value, '0');
      expect(value).toBe('12.50');

      // Ignores third decimal digit and duplicate dots
      expect(applyNumPadKey(value, '9')).toBe('12.50');
      expect(applyNumPadKey(value, '.')).toBe('12.50');
    });

    it('handles leading decimal point and redundant leading zeros cleanly', () => {
      expect(applyNumPadKey('', '.')).toBe('0.');
      expect(applyNumPadKey('0', '0')).toBe('0');
      expect(applyNumPadKey('0', '5')).toBe('5');
      expect(applyNumPadKey('0', '.')).toBe('0.');
    });

    it('caps integer part at 9 digits and supports backspace and clear', () => {
      expect(applyNumPadKey('123456789', '0')).toBe('123456789');
      expect(applyNumPadKey('12.5', 'backspace')).toBe('12.');
      expect(applyNumPadKey('12.', 'backspace')).toBe('12');
      expect(applyNumPadKey('', 'backspace')).toBe('');
      expect(applyNumPadKey('125.50', 'clear')).toBe('');
    });
  });

  describe('NumPad component', () => {
    it('emits updated values on digit press, decimal press, backspace, and long-press clear', async () => {
      const onChange = jest.fn();
      const { getByTestId, rerender } = await render(<NumPad onChange={onChange} value="" />);

      await fireEvent.press(getByTestId('numpad-key-5'));
      expect(onChange).toHaveBeenLastCalledWith('5');

      await rerender(<NumPad onChange={onChange} value="5" />);
      await fireEvent.press(getByTestId('numpad-key-.'));
      expect(onChange).toHaveBeenLastCalledWith('5.');

      await rerender(<NumPad onChange={onChange} value="5.2" />);
      await fireEvent.press(getByTestId('numpad-key-backspace'));
      expect(onChange).toHaveBeenLastCalledWith('5.');

      await rerender(<NumPad onChange={onChange} value="52.50" />);
      await fireEvent(getByTestId('numpad-key-backspace'), 'longPress');
      expect(onChange).toHaveBeenLastCalledWith('');
    });

    it('ignores presses when disabled', async () => {
      const onChange = jest.fn();
      const { getByTestId } = await render(<NumPad disabled onChange={onChange} value="10" />);

      await fireEvent.press(getByTestId('numpad-key-5'));
      await fireEvent.press(getByTestId('numpad-key-backspace'));
      await fireEvent(getByTestId('numpad-key-backspace'), 'longPress');
      expect(onChange).not.toHaveBeenCalled();
    });
  });
});
