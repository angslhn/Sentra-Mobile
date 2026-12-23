import { StyleSheet, View } from 'react-native'

import { Colors, Radius } from '@/constants/theme'

import { AppText } from './AppText'

import type { ReactElement, ReactNode } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'

export type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'accent'

export type BadgeProps = {
  children: ReactNode
  tone?: BadgeTone
  style?: StyleProp<ViewStyle>
}

const TONES: Record<BadgeTone, { background: string; border: string; text: string }> = {
  neutral: { background: Colors.panelAlt, border: Colors.border, text: Colors.muted },
  success: { background: Colors.successBg, border: 'rgba(52, 211, 153, 0.32)', text: Colors.successText },
  warning: { background: Colors.warningBg, border: 'rgba(251, 191, 36, 0.32)', text: Colors.warningText },
  danger: { background: Colors.dangerBg, border: 'rgba(251, 113, 133, 0.38)', text: Colors.dangerText },
  info: { background: Colors.infoBg, border: 'rgba(96, 165, 250, 0.32)', text: Colors.infoText },
  accent: { background: 'rgba(56, 189, 248, 0.14)', border: Colors.borderGlass, text: Colors.cyan },
}

/**
 * Label status kecil berbentuk pil dengan warna semantik.
 *
 * @param tone - warna semantik badge, default `neutral`.
 */
export const Badge = ({ children, tone = 'neutral', style }: BadgeProps): ReactElement => {
  const palette = TONES[tone]

  return (
    <View
      style={[
        styles.base,
        { backgroundColor: palette.background, borderColor: palette.border },
        style,
      ]}
    >
      <AppText variant="caption" color={palette.text} style={styles.text} numberOfLines={1}>
        {children}
      </AppText>
    </View>
  )
}

const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  text: {
    fontSize: 10.5,
    lineHeight: 14,
    letterSpacing: 0.4,
  },
})

export default Badge
