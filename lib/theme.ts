export const COLORS = {
  ink: '#080A0F',
  navy: '#131720',
  royal: '#4886FF',
  lime: '#FFD231',
  amber: '#FF881A',
  emerald: '#22D38A',
  white: '#F7F8FC',
  coral: '#FF2E4C',
} as const;

export const GRADIENTS = {
  hero: [COLORS.royal, '#1C3570', COLORS.ink] as const,
  heroLight: ['#639BFF', COLORS.royal, '#2560E0'] as const,
  glassDarkSheen: ['rgba(247, 248, 252, 0.06)', 'rgba(19, 23, 32, 0.30)'] as const,
  glassLightSheen: ['rgba(255, 255, 255, 0.98)', 'rgba(232, 240, 255, 0.78)'] as const,
} as const;
