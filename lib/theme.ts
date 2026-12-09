export const COLORS = {
  ink: '#16181D',
  navy: '#20242E',
  royal: '#4C6FFF',
  lime: '#D5F97A',
  amber: '#FBBF24',
  emerald: '#34D399',
  white: '#F7F8FC',
  coral: '#FF6B6B',
} as const;

export const GRADIENTS = {
  hero: [COLORS.royal, '#263469', COLORS.ink] as const,
  heroLight: ['#5B7BFF', COLORS.royal, '#2945C8'] as const,
  glassDarkSheen: ['rgba(247, 248, 252, 0.08)', 'rgba(32, 36, 46, 0.24)'] as const,
  glassLightSheen: ['rgba(255, 255, 255, 0.96)', 'rgba(230, 237, 255, 0.72)'] as const,
} as const;
