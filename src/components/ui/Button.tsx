import { Ionicons } from '@expo/vector-icons'
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native'

import { Colors, Fonts, Radius } from '@/constants/theme'

import type { ComponentProps, ReactElement } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'

export type ButtonVariant = 'primary' | 'subtle' | 'ghost' | 'danger' | 'success'
export type ButtonSize = 'md' | 'sm'

export type ButtonProps = {
  label: string
  onPress?: () => void
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  disabled?: boolean
  icon?: ComponentProps<typeof Ionicons>['name']
  block?: boolean
  style?: StyleProp<ViewStyle>
  testID?: string
}

type VariantColors = {
  background: string
  border: string
  text: string
  spinner: string
}

const VARIANT_COLORS: Record<ButtonVariant, VariantColors> = {
  primary: {
    background: Colors.accent,
    border: Colors.accent,
    text: Colors.onAccent,
    spinner: Colors.onAccent,
  },
  subtle: {
    background: Colors.panelAlt,
    border: Colors.border,
    text: Colors.text,
    spinner: Colors.text,
  },
  ghost: {
    background: Colors.transparent,
    border: 'rgba(56, 189, 248, 0.35)',
    text: Colors.cyan,
    spinner: Colors.cyan,
  },
  danger: {
    background: Colors.dangerBg,
    border: 'rgba(251, 113, 133, 0.38)',
    text: Colors.dangerText,
    spinner: Colors.dangerText,
  },
  success: {
    background: Colors.successBg,
    border: 'rgba(52, 211, 153, 0.38)',
    text: Colors.successText,
    spinner: Colors.successText,
  },
}

/**
 * Tombol aksi Sentra dengan lima varian visual dan status memuat.
 *
 * @param label - teks tombol.
 * @param variant - gaya visual tombol, default `primary`.
 * @param size - ukuran tombol, default `md`.
 * @param loading - tampilkan spinner dan nonaktifkan tombol.
 * @param disabled - nonaktifkan tombol.
 * @param icon - ikon Ionicons di kiri label.
 * @param block - buat tombol memenuhi lebar induk.
 */
export const Button = ({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon,
  block = false,
  style,
  testID,
}: ButtonProps): ReactElement => {
  const palette = VARIANT_COLORS[variant]
  const inactive = disabled || loading
  const textSize = size === 'sm' ? 13 : 14

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      onPress={onPress}
      disabled={inactive}
      style={({ pressed }): (ViewStyle | false)[] => [
        styles.base,
        size === 'sm' ? styles.small : styles.medium,
        {
          backgroundColor: palette.background,
          borderColor: palette.border,
        },
        block && styles.block,
        inactive && styles.inactive,
        pressed && styles.pressed,
        style as ViewStyle,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={palette.spinner} />
      ) : (
        icon !== undefined && <Ionicons name={icon} size={textSize + 3} color={palette.text} />
      )}
      <Text
        style={[
          styles.label,
          { color: palette.text, fontSize: textSize },
          size === 'sm' && styles.smallLabel,
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  medium: {
    minHeight: 46,
    paddingVertical: 11,
    paddingHorizontal: 16,
  },
  small: {
    minHeight: 36,
    paddingVertical: 7,
    paddingHorizontal: 12,
  },
  block: {
    width: '100%',
  },
  inactive: {
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.985 }],
  },
  label: {
    fontFamily: Fonts.sans,
    fontWeight: '700',
    letterSpacing: 0.1,
  },
  smallLabel: {
    fontWeight: '600',
  },
})

export default Button
