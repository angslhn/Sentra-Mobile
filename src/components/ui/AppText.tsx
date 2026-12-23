import { StyleSheet, Text } from 'react-native'

import { Colors, Fonts } from '@/constants/theme'

import type { ReactElement } from 'react'
import type { TextProps, TextStyle } from 'react-native'

export type TextVariant =
  | 'display'
  | 'title'
  | 'heading'
  | 'section'
  | 'body'
  | 'bodyStrong'
  | 'small'
  | 'smallStrong'
  | 'caption'
  | 'eyebrow'
  | 'mono'
  | 'code'

export type AppTextProps = TextProps & {
  variant?: TextVariant
  color?: string
}

/**
 * Teks dengan skala tipografi tema Deep Space IoT.
 *
 * @param variant - gaya teks yang dipakai, default `body`.
 * @param color - warna opsional yang menimpa warna bawaan varian.
 * @param style - gaya tambahan dari pemanggil.
 */
export const AppText = ({
  variant = 'body',
  color,
  style,
  ...rest
}: AppTextProps): ReactElement => (
  <Text {...rest} style={[styles.base, styles[variant], color !== undefined && { color }, style]} />
)

const styles = StyleSheet.create<Record<TextVariant | 'base', TextStyle>>({
  base: {
    fontFamily: Fonts.sans,
    color: Colors.text,
  },
  display: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '800',
    color: Colors.title,
    letterSpacing: -0.6,
  },
  title: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '700',
    color: Colors.title,
    letterSpacing: -0.4,
  },
  heading: {
    fontSize: 19,
    lineHeight: 25,
    fontWeight: '700',
    color: Colors.title,
    letterSpacing: -0.2,
  },
  section: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '700',
    color: Colors.title,
  },
  body: {
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '400',
    color: Colors.text,
  },
  bodyStrong: {
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '600',
    color: Colors.title,
  },
  small: {
    fontSize: 12.5,
    lineHeight: 18,
    fontWeight: '400',
    color: Colors.muted,
  },
  smallStrong: {
    fontSize: 12.5,
    lineHeight: 18,
    fontWeight: '600',
    color: Colors.text,
  },
  caption: {
    fontSize: 10.5,
    lineHeight: 14,
    fontWeight: '700',
    color: Colors.muted,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  eyebrow: {
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '700',
    color: Colors.cyan,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
  mono: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
    color: Colors.text,
    fontFamily: Fonts.mono,
  },
  code: {
    fontSize: 17,
    lineHeight: 24,
    fontWeight: '600',
    color: Colors.title,
    fontFamily: Fonts.mono,
    letterSpacing: 1.4,
  },
})

export default AppText
