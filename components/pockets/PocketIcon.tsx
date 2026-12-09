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

const CONTAINER_BG_CLASSES: Record<PocketColorToken | 'flame', string> = {
  rose: 'bg-rose/15 border-rose/30 dark:bg-rose/15 dark:border-rose/30',
  volt: 'bg-ink border-ink dark:bg-volt/15 dark:border-volt/30',
  white: 'bg-white border-ink/15 dark:bg-white dark:border-white',
  ink: 'bg-ink border-ink dark:bg-surface dark:border-white/25',
  flame: 'bg-flame/15 border-flame/30 dark:bg-flame/15 dark:border-flame/30',
};

function getContainerBgClass(color: string): string {
  switch (color) {
    case 'rose':
      return CONTAINER_BG_CLASSES.rose;
    case 'volt':
    case 'sunglow':
    case 'lime':
      return CONTAINER_BG_CLASSES.volt;
    case 'flame':
    case 'scarlet':
    case 'coral':
      return CONTAINER_BG_CLASSES.flame;
    case 'white':
      return CONTAINER_BG_CLASSES.white;
    case 'ink':
    case 'blueberry':
    case 'royal':
    default:
      return CONTAINER_BG_CLASSES.ink;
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
