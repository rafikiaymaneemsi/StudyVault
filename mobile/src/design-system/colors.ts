export const colors = {
  primary: '#171717',
  gold: '#DDAA39',
  background: '#FFFDF9',
  surface: '#FFFFFF',
  secondary: '#F4F3F1',
  textPrimary: '#171717',
  textSecondary: '#777777',
  border: '#EAE8E4',
  pdf: '#E54848',
  success: '#4A9B6D',
  warning: '#E7A23C',
  white: '#FFFFFF',
  black: '#171717',
} as const;

export type AppColors = typeof colors;
