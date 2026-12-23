import { Ionicons } from '@expo/vector-icons'
import { StyleSheet, View } from 'react-native'

import { Colors, Radius } from '@/constants/theme'

import { AppText } from './AppText'

import type { ComponentProps, ReactElement, ReactNode } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'

export type BannerTone = 'info' | 'success' | 'warning' | 'error'

export type BannerProps = {
  tone?: BannerTone
  children: ReactNode
  icon?: ComponentProps<typeof Ionicons>['name']
  style?: StyleProp<ViewStyle>
}

const TONES: Record<
  BannerTone,
  { background: string; border: string; text: string; icon: ComponentProps<typeof Ionicons>['name'] }
> = {
  info: {
    background: Colors.infoBg,
    border: 'rgba(96, 165, 250, 0.32)',
    text: Colors.infoText,
    icon: 'information-circle-outline',
  },
  success: {
    background: Colors.successBg,
    border: 'rgba(52, 211, 153, 0.32)',
    text: Colors.successText,
    icon: 'checkmark-circle-outline',
  },
  warning: {
    background: Colors.warningBg,
    border: 'rgba(251, 191, 36, 0.32)',
    text: Colors.warningText,
    icon: 'warning-outline',
  },
  error: {
    background: Colors.dangerBg,
    border: 'rgba(251, 113, 133, 0.38)',
    text: Colors.dangerText,
    icon: 'alert-circle-outline',
  },
}

/**
 * Kotak pesan sebaris untuk error, peringatan, info, atau konfirmasi.
 *
 * @param tone - jenis pesan, default `info`.
 * @param icon - ikon opsional yang menimpa ikon bawaan tone.
 */
export const Banner = ({ tone = 'info', children, icon, style }: BannerProps): ReactElement => {
  const palette = TONES[tone]

  return (
    <View
      accessibilityRole="alert"
      style={[
        styles.base,
        { backgroundColor: palette.background, borderColor: palette.border },
        style,
      ]}
    >
      <Ionicons name={icon ?? palette.icon} size={18} color={palette.text} style={styles.icon} />
      <View style={styles.body}>
        {typeof children === 'string' ? (
          <AppText variant="smallStrong" color={palette.text} style={styles.text}>
            {children}
          </AppText>
        ) : (
          children
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  icon: {
    marginTop: 1,
  },
  body: {
    flex: 1,
  },
  text: {
    lineHeight: 19,
  },
})

export default Banner
