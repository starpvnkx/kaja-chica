import type { PocketColorToken } from '@/domain/schemas';
import { COLORS } from '@/lib/theme';

export function normalizePocketColor(color: string): PocketColorToken {
  switch (color) {
    case 'rose':
    case 'coral':
    case 'scarlet':
    case 'beer':
      return 'rose';
    case 'volt':
    case 'sunglow':
    case 'lime':
      return 'volt';
    case 'white':
      return 'white';
    case 'ink':
    case 'blueberry':
    case 'royal':
    default:
      return 'ink';
  }
}

export function getPocketColorHex(color: string): string {
  switch (color) {
    case 'rose':
      return COLORS.rose;
    case 'volt':
    case 'sunglow':
    case 'lime':
      return COLORS.volt;
    case 'flame':
    case 'scarlet':
    case 'coral':
      return COLORS.flame;
    case 'amber':
    case 'beer':
      return COLORS.amber;
    case 'white':
      return COLORS.ink;
    case 'ink':
    case 'blueberry':
    case 'royal':
    default:
      return COLORS.white;
  }
}
