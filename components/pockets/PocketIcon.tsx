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

const CONTAINER_BG_CLASSES: Record<PocketColorToken, string> = {
  lime: 'bg-ink border-ink dark:bg-lime/15 dark:border-lime/25',
  royal: 'bg-royal/15 border-royal/25 dark:bg-royal/20 dark:border-royal/35',
  coral: 'bg-coral/15 border-coral/30 dark:bg-coral/15 dark:border-coral/30',
  white: 'bg-ink border-ink dark:bg-white/10 dark:border-white/20',
};

function getContainerBgClass(color: string): string {
  if (color in CONTAINER_BG_CLASSES) {
    return CONTAINER_BG_CLASSES[color as PocketColorToken];
  }
  return CONTAINER_BG_CLASSES.lime;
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
