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
} as const;
