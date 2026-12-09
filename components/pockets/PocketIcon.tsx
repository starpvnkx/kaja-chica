import {
  Briefcase,
  Bus,
  Coffee,
  Gift,
  Heart,
  Home,
  PiggyBank,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Utensils,
  Zap,
} from 'lucide-react-native';
import { View } from 'react-native';

import type { PocketColorToken } from '@/domain/schemas';
import { getPocketColorHex } from '@/lib/pocketIcons';

export interface PocketIconGlyphProps {
  readonly icon: string;
  readonly color: string;
  readonly size?: number;
}

export function PocketIconGlyph({ icon, color, size = 20 }: PocketIconGlyphProps) {
  switch (icon) {
    case 'utensils':
      return <Utensils color={color} size={size} strokeWidth={1.8} />;
    case 'bus':
      return <Bus color={color} size={size} strokeWidth={1.8} />;
    case 'sparkles':
      return <Sparkles color={color} size={size} strokeWidth={1.8} />;
    case 'home':
      return <Home color={color} size={size} strokeWidth={1.8} />;
    case 'shopping-bag':
      return <ShoppingBag color={color} size={size} strokeWidth={1.8} />;
    case 'heart':
      return <Heart color={color} size={size} strokeWidth={1.8} />;
    case 'coffee':
      return <Coffee color={color} size={size} strokeWidth={1.8} />;
    case 'smartphone':
      return <Smartphone color={color} size={size} strokeWidth={1.8} />;
    case 'zap':
      return <Zap color={color} size={size} strokeWidth={1.8} />;
    case 'gift':
      return <Gift color={color} size={size} strokeWidth={1.8} />;
    case 'briefcase':
      return <Briefcase color={color} size={size} strokeWidth={1.8} />;
    case 'piggy-bank':
    default:
      return <PiggyBank color={color} size={size} strokeWidth={1.8} />;
  }
}

export interface PocketIconProps {
  readonly icon: string;
  readonly color: string;
  readonly size?: number;
  readonly className?: string;
}

const CONTAINER_BG_CLASSES: Record<PocketColorToken | 'scarlet', string> = {
  sunglow: 'bg-ink border-ink dark:bg-sunglow/15 dark:border-sunglow/25',
  blueberry: 'bg-blueberry/15 border-blueberry/25 dark:bg-blueberry/20 dark:border-blueberry/35',
  beer: 'bg-beer/15 border-beer/30 dark:bg-beer/15 dark:border-beer/30',
  scarlet: 'bg-scarlet/15 border-scarlet/30 dark:bg-scarlet/15 dark:border-scarlet/30',
  white: 'bg-ink border-ink dark:bg-white/10 dark:border-white/20',
};

function getContainerBgClass(color: string): string {
  switch (color) {
    case 'blueberry':
    case 'royal':
      return CONTAINER_BG_CLASSES.blueberry;
    case 'beer':
    case 'amber':
      return CONTAINER_BG_CLASSES.beer;
    case 'scarlet':
    case 'coral':
      return CONTAINER_BG_CLASSES.scarlet;
    case 'white':
      return CONTAINER_BG_CLASSES.white;
    case 'sunglow':
    case 'lime':
    default:
      return CONTAINER_BG_CLASSES.sunglow;
  }
}

export function PocketIcon({ icon, color, size = 20, className = '' }: PocketIconProps) {
  const strokeColor = getPocketColorHex(color);

  return (
    <View
      className={`h-11 w-11 items-center justify-center rounded-xl border ${getContainerBgClass(color)} ${className}`.trim()}
    >
      <PocketIconGlyph color={strokeColor} icon={icon} size={size} />
    </View>
  );
}
