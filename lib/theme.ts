export const COLORS = {
  ink: '#0D0303',
  surface: '#171112',
  white: '#EFF8FF',
  rose: '#FF0055',
  volt: '#BBEF1F',
  amber: '#F59E0B',
  flame: '#FF4D1A',
} as const;

export const GRADIENTS = {
  hero: ['#1E0A10', '#130A0C', COLORS.ink] as const,
  heroLight: ['#1B0B10', '#12080A', COLORS.ink] as const,
  glassDarkSheen: ['rgba(239, 248, 255, 0.06)', 'rgba(23, 17, 18, 0.40)'] as const,
  glassLightSheen: ['rgba(255, 255, 255, 0.96)', 'rgba(239, 248, 255, 0.85)'] as const,
} as const;
