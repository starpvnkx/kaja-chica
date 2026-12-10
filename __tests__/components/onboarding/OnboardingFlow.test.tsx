import { fireEvent, render } from '@testing-library/react-native';

import { OnboardingFlow } from '@/components/onboarding/OnboardingFlow';

describe('components/onboarding/OnboardingFlow', () => {
  it('guides the user through 3 steps to choose currency and suggested pockets', async () => {
    const onComplete = jest.fn();
    const { getByTestId } = await render(<OnboardingFlow onComplete={onComplete} />);

    expect(getByTestId('onboarding-step-1')).toBeTruthy();

    await fireEvent.press(getByTestId('onboarding-next-button'));
    expect(getByTestId('onboarding-step-2')).toBeTruthy();

    await fireEvent.press(getByTestId('onboarding-currency-USD'));
    await fireEvent.press(getByTestId('onboarding-next-button'));
    expect(getByTestId('onboarding-step-3')).toBeTruthy();

    // Deselect "fun" and add "home"
    await fireEvent.press(getByTestId('onboarding-preset-fun'));
    await fireEvent.press(getByTestId('onboarding-preset-home'));

    await fireEvent.press(getByTestId('onboarding-finish-button'));

    expect(onComplete).toHaveBeenCalledTimes(1);
    const payload = onComplete.mock.calls[0]?.[0];
    expect(payload.currencyCode).toBe('USD');
    expect(payload.selectedPresets.map((p: { id: string }) => p.id)).toEqual([
      'food',
      'transport',
      'savings',
      'home',
    ]);
  });

  it('allows finishing without creating suggested pockets', async () => {
    const onComplete = jest.fn();
    const { getByTestId } = await render(<OnboardingFlow onComplete={onComplete} />);

    await fireEvent.press(getByTestId('onboarding-next-button'));
    await fireEvent.press(getByTestId('onboarding-next-button'));
    await fireEvent.press(getByTestId('onboarding-skip-pockets-button'));

    expect(onComplete).toHaveBeenCalledWith({
      currencyCode: 'NIO',
      selectedPresets: [],
    });
  });
});
