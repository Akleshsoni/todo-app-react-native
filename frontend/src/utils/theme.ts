export const colors = {
  background: '#0F1226',
  surface: '#1B1F3B',
  surfaceAlt: '#242A52',
  primary: '#7C5CFF',
  primaryDark: '#5B3FE0',
  accent: '#00E5C7',
  danger: '#FF5C7A',
  textPrimary: '#F5F5FF',
  textSecondary: '#9A9FC7',
  border: '#2E3466',
  priorityHigh: '#FF5C7A',
  priorityMedium: '#FFC15E',
  priorityLow: '#5CD6FF',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const radius = {
  sm: 8,
  md: 14,
  lg: 22,
  pill: 999,
};

export const fontSizes = {
  sm: 13,
  md: 15,
  lg: 18,
  xl: 24,
  xxl: 30,
};

export const priorityColor = (priority: 'low' | 'medium' | 'high'): string => {
  switch (priority) {
    case 'high':
      return colors.priorityHigh;
    case 'medium':
      return colors.priorityMedium;
    default:
      return colors.priorityLow;
  }
};
