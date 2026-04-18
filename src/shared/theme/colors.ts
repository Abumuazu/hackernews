const hnOrange = '#FF6600';
const hnOrangeDim = '#CC5200';

export const Colors = {
  dark: {
    background: '#0D0D0D',
    surface: '#1A1A1A',
    surfaceElevated: '#252525',
    border: '#2C2C2C',
    skeleton: '#2A2A2A',
    skeletonHighlight: '#3A3A3A',
    text: {
      primary: '#F2F2F2',
      secondary: '#A3A3A3',
      tertiary: '#5C5C5C',
      accent: hnOrange,
      link: '#60A5FA',
    },
    accent: hnOrange,
    accentDim: hnOrangeDim,
    error: '#F87171',
    errorSurface: '#2D1B1B',
    success: '#4ADE80',
    warning: '#FBBF24',
    offline: '#92400E',
    offlineSurface: '#1C0D00',
    icon: { default: '#A3A3A3', active: hnOrange, inactive: '#5C5C5C' },
    tab: { active: hnOrange, inactive: '#5C5C5C', background: '#111111', border: '#2C2C2C' },
    header: { background: '#111111', text: '#F2F2F2', border: '#2C2C2C' },
  },
  light: {
    background: '#F7F7F7',
    surface: '#FFFFFF',
    surfaceElevated: '#F0F0F0',
    border: '#E5E5E5',
    skeleton: '#E8E8E8',
    skeletonHighlight: '#F5F5F5',
    text: {
      primary: '#111111',
      secondary: '#6B6B6B',
      tertiary: '#AAAAAA',
      accent: hnOrange,
      link: '#2563EB',
    },
    accent: hnOrange,
    accentDim: hnOrangeDim,
    error: '#DC2626',
    errorSurface: '#FEF2F2',
    success: '#16A34A',
    warning: '#D97706',
    offline: '#92400E',
    offlineSurface: '#FFFBEB',
    icon: { default: '#6B6B6B', active: hnOrange, inactive: '#AAAAAA' },
    tab: { active: hnOrange, inactive: '#AAAAAA', background: '#FFFFFF', border: '#E5E5E5' },
    header: { background: '#FFFFFF', text: '#111111', border: '#E5E5E5' },
  },
} as const;

export type ColorScheme = 'dark' | 'light';
export type ThemeColors = typeof Colors.dark | typeof Colors.light;
