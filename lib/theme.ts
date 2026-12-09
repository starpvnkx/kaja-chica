export const COLORS = {
  ink: '#07080B',
  surface: '#121318',
  sunglow: '#FFD231',
  beer: '#FF881A',
  mint: '#22D38A',
  white: '#F8F9FB',
  scarlet: '#FF2E4C',
} as const;

export const GRADIENTS = {
  hero: ['#242015', '#121318', COLORS.ink] as const,
  heroLight: ['#1D1E24', '#101116', COLORS.ink] as const,
  glassDarkSheen: ['rgba(248, 249, 251, 0.06)', 'rgba(18, 19, 24, 0.38)'] as const,
  glassLightSheen: ['rgba(255, 255, 255, 0.98)', 'rgba(248, 249, 251, 0.85)'] as const,
} as const;
