import { Delete } from 'lucide-react-native';
import { View } from 'react-native';

import { useAppTheme } from '@/hooks/useAppTheme';
import { es } from '@/i18n/es';
import { triggerHaptic } from '@/lib/haptics';
import { COLORS } from '@/lib/theme';

import { SpringPressable } from './SpringPressable';
import { Text } from './Text';

export type NumPadDigit = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9';

export type NumPadKey = NumPadDigit | '.' | 'backspace' | 'clear';

export interface NumPadProps {
  readonly value: string;
  readonly onChange: (nextValue: string) => void;
  readonly disabled?: boolean;
  readonly className?: string;
  readonly testID?: string;
}

const MAX_INTEGER_DIGITS = 9;
const MAX_DECIMAL_DIGITS = 2;

const KEY_ROWS: readonly (readonly Exclude<NumPadKey, 'clear'>[])[] = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['.', '0', 'backspace'],
];

export function applyNumPadKey(current: string, key: NumPadKey): string {
  if (key === 'clear') {
    return '';
  }

  if (key === 'backspace') {
    return current.slice(0, -1);
  }

  if (key === '.') {
    if (current.includes('.')) {
      return current;
    }
    return current === '' ? '0.' : `${current}.`;
  }

  const dotIndex = current.indexOf('.');
  if (dotIndex !== -1) {
    const decimals = current.slice(dotIndex + 1);
    if (decimals.length >= MAX_DECIMAL_DIGITS) {
      return current;
    }
    return `${current}${key}`;
  }

  if (current === '0') {
    return key === '0' ? '0' : key;
  }

  if (current.length >= MAX_INTEGER_DIGITS) {
    return current;
  }

  return `${current}${key}`;
}

export function NumPad({ value, onChange, disabled = false, className = '', testID }: NumPadProps) {
  const { isDark } = useAppTheme();

  const handlePress = (key: Exclude<NumPadKey, 'clear'>) => {
    if (disabled) {
      return;
    }
    const next = applyNumPadKey(value, key);
    if (next !== value) {
      onChange(next);
    }
  };

  const handleClear = () => {
    if (disabled || value === '') {
      return;
    }
    triggerHaptic('selection');
    onChange(applyNumPadKey(value, 'clear'));
  };

  return (
    <View className={`gap-2.5 ${className}`.trim()} testID={testID}>
      {KEY_ROWS.map((row, rowIndex) => (
        <View className="flex-row gap-2.5" key={rowIndex}>
          {row.map((key) => {
            const isBackspace = key === 'backspace';
            const isDecimal = key === '.';
            const label = isBackspace
              ? es.ui.numPad.backspaceLabel
              : isDecimal
                ? es.ui.numPad.decimalLabel
                : key;

            return (
              <View className="flex-1" key={key}>
                <SpringPressable
                  accessibilityHint={isBackspace ? es.ui.numPad.backspaceHint : undefined}
                  accessibilityLabel={label}
                  accessibilityRole="button"
                  accessibilityState={{ disabled }}
                  className={`min-h-[56px] w-full items-center justify-center rounded-[18px] border border-ink/10 bg-white/90 dark:border-white/15 dark:bg-surface/65 ${disabled ? 'opacity-50' : ''}`}
                  disabled={disabled}
                  haptic="light"
                  onLongPress={isBackspace ? handleClear : undefined}
                  onPress={() => handlePress(key)}
                  scaleTo={0.94}
                  testID={`numpad-key-${key}`}
                >
                  {isBackspace ? (
                    <Delete
                      color={isDark ? COLORS.white : COLORS.ink}
                      size={22}
                      strokeWidth={1.8}
                    />
                  ) : (
                    <Text tabular variant="title">
                      {key}
                    </Text>
                  )}
                </SpringPressable>
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}
