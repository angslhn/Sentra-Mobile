import { Ionicons } from '@expo/vector-icons'
import { ActivityIndicator, Pressable, StyleSheet } from 'react-native'

import { Colors, Radius } from '@/constants/theme'

import type { ComponentProps, ReactElement } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'

export type IconButtonProps = {
  name: ComponentProps<typeof Ionicons>['name']
  onPress?: () => void
  accessibilityLabel: string
  color?: string
  size?: number
  loading?: boolean
  disabled?: boolean
  variant?: 'panel' | 'ghost' | 'danger'
  style?: StyleProp<ViewStyle>
}

const VARIANT_STYLES = {
  panel: {
    backgroundColor: Colors.panelAlt,
    borderColor: Colors.border,
  },
  ghost: {
    backgroundColor: Colors.transparent,
    borderColor: Colors.transparent,
  },
  danger: {
    backgroundColor: Colors.dangerBg,
    borderColor: 'rgba(251, 113, 133, 0.35)',
  },
} as const

/**
 * Tombol ikon persegi membulat untuk aksi cepat di header atau baris input.
 *
 * @param name - ikon Ionicons yang ditampilkan.
 * @param accessibilityLabel - label aksesibilitas untuk pembaca layar.
 * @param size - ukuran sisi tombol, default 40.
 * @param variant - gaya latar tombol, default `panel`.
 */
export const IconButton = ({
  name,
  onPress,
  accessibilityLabel,
  color = Colors.text,
  size = 40,
  loading = false,
  disabled = false,
  variant = 'panel',
  style,
}: IconButtonProps): ReactElement => {
  const inactive = disabled || loading

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: inactive, busy: loading }}
      onPress={onPress}
      disabled={inactive}
      hitSlop={6}
      style={({ pressed }): (ViewStyle | false)[] => [
        styles.base,
        VARIANT_STYLES[variant],
        { width: size, height: size, opacity: inactive ? 0.45 : pressed ? 0.7 : 1 },
        style as ViewStyle,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={color} />
      ) : (
        <Ionicons name={name} size={Math.round(size * 0.5)} color={color} />
      )}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.md,
    borderWidth: 1,
  },
})

export default IconButton
