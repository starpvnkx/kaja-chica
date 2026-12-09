export const COLORS = {
  ink: '#07080B',
  surface: '#12141A',
  blueberry: '#4886FF',
  sunglow: '#FFD231',
  beer: '#FF881A',
  mint: '#22D38A',
  white: '#F7F8FC',
  scarlet: '#FF2E4C',
} as const;

export const GRADIENTS = {
  hero: [COLORS.blueberry, '#22479E', COLORS.ink] as const,
  heroLight: ['#5E96FF', COLORS.blueberry, '#2F6CEB'] as const,
  glassDarkSheen: ['rgba(247, 248, 252, 0.05)', 'rgba(18, 20, 26, 0.35)'] as const,
  glassLightSheen: ['rgba(255, 255, 255, 0.98)', 'rgba(235, 241, 255, 0.72)'] as const,
} as const;
