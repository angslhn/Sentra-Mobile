import { Platform } from 'react-native'

/**
 * Token warna Sentra - tema "Deep Space IoT" yang sama dengan dashboard web.
 * Nilai konkret dicatat di `PROJECT.md` agar konsisten antar layar.
 */
export const Colors = {
  bg: '#070d18',
  bgSoft: '#0b1424',
  panel: '#101c31',
  panelAlt: '#15233c',
  field: '#0a1526',
  border: '#1e3050',
  borderStrong: '#2a4066',
  borderGlass: 'rgba(56, 189, 248, 0.16)',
  text: '#e8f0fb',
  title: '#f3f8ff',
  muted: '#8fa6c6',
  mutedSoft: '#6d86a8',
  cyan: '#67e8f9',
  accent: '#38bdf8',
  accent2: '#22d3ee',
  onAccent: '#04121d',
  success: '#34d399',
  successText: '#a7f3d0',
  successBg: 'rgba(52, 211, 153, 0.12)',
  danger: '#fb7185',
  dangerText: '#fecdd3',
  dangerBg: 'rgba(251, 113, 133, 0.12)',
  warning: '#fbbf24',
  warningText: '#fde68a',
  warningBg: 'rgba(251, 191, 36, 0.12)',
  info: '#60a5fa',
  infoText: '#bfdbfe',
  infoBg: 'rgba(96, 165, 250, 0.12)',
  overlay: 'rgba(2, 8, 20, 0.74)',
  transparent: 'transparent',
  white: '#ffffff',
} as const

export const Spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const

export const Radius = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 22,
  pill: 999,
} as const

export const Fonts = {
  sans: Platform.select({
    ios: 'System',
    android: 'sans-serif',
    default: 'system-ui',
  }) as string,
  sansMedium: Platform.select({
    ios: 'System',
    android: 'sans-serif-medium',
    default: 'system-ui',
  }) as string,
  mono: Platform.select({
    ios: 'Menlo',
    android: 'monospace',
    default: 'monospace',
  }) as string,
} as const

export const Shadows = {
  card: {
    shadowColor: '#020814',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.38,
    shadowRadius: 16,
    elevation: 6,
  },
  glow: {
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 16,
    elevation: 5,
  },
} as const

export const Layout = {
  screenPadding: 18,
  contentMaxWidth: 720,
} as const
