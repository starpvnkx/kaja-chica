export const COLORS = {
  ink: '#0B1020',
  navy: '#16224A',
  royal: '#2F4BFF',
  lime: '#C8F55A',
  white: '#F7F8FC',
  coral: '#FF6B6B',
} as const;

export const GRADIENTS = {
  hero: [COLORS.royal, COLORS.navy, COLORS.ink] as const,
  glassDarkSheen: ['rgba(247, 248, 252, 0.08)', 'rgba(22, 34, 74, 0.14)'] as const,
  glassLightSheen: ['rgba(255, 255, 255, 0.85)', 'rgba(247, 248, 252, 0.45)'] as const,
} as const;
