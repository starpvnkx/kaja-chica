import type { PocketColorToken } from '@/domain/schemas';
import { COLORS } from '@/lib/theme';

export function getPocketColorHex(color: string): string {
  switch (color as PocketColorToken) {
    case 'royal':
      return COLORS.royal;
    case 'coral':
      return COLORS.coral;
    case 'white':
      return COLORS.white;
    case 'lime':
    default:
      return COLORS.lime;
  }
}
