import type { PocketColorToken } from '@/domain/schemas';
import { COLORS } from '@/lib/theme';

export function normalizePocketColor(color: string): PocketColorToken {
  switch (color) {
    case 'ink':
    case 'blueberry':
    case 'royal':
      return 'ink';
    case 'beer':
    case 'coral':
      return 'beer';
    case 'white':
      return 'white';
    case 'sunglow':
    case 'lime':
    default:
      return 'sunglow';
  }
}

export function getPocketColorHex(color: string): string {
  switch (color) {
    case 'ink':
    case 'blueberry':
    case 'royal':
      return COLORS.white;
    case 'beer':
    case 'amber':
      return COLORS.beer;
    case 'scarlet':
    case 'coral':
      return COLORS.scarlet;
    case 'white':
      return COLORS.ink;
    case 'sunglow':
    case 'lime':
    default:
      return COLORS.sunglow;
  }
}
