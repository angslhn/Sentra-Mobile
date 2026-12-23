import { useState } from 'react'
import { StyleSheet, TextInput, View } from 'react-native'

import { Colors, Fonts, Radius } from '@/constants/theme'

import { AppText } from './AppText'
import { IconButton } from './IconButton'

import type { ReactElement, ReactNode } from 'react'
import type { StyleProp, TextInputProps, TextStyle, ViewStyle } from 'react-native'

export type TextFieldProps = Omit<TextInputProps, 'style'> & {
  label: string
  hint?: string
  error?: string | null
  containerStyle?: StyleProp<ViewStyle>
  inputStyle?: StyleProp<TextStyle>
  trailing?: ReactNode
}

/**
 * Input teks berlabel dengan petunjuk, pesan error, dan tombol lihat sandi.
 * Bila `secureTextEntry` aktif, tombol mata muncul otomatis di sisi kanan.
 *
 * @param label - label di atas input.
 * @param hint - teks bantuan kecil di bawah input.
 * @param error - pesan error yang menggantikan teks bantuan.
 * @param trailing - elemen kustom di dalam sisi kanan input.
 */
export const TextField = ({
  label,
  hint,
  error,
  containerStyle,
  inputStyle,
  trailing,
  secureTextEntry = false,
  editable = true,
  onFocus,
  onBlur,
  ...rest
}: TextFieldProps): ReactElement => {
  const [focused, setFocused] = useState(false)
  const [hidden, setHidden] = useState(true)
  const showEye = secureTextEntry && trailing === undefined
  const hasAccessory = showEye || trailing !== undefined

  return (
    <View style={[styles.container, containerStyle]}>
      <AppText variant="smallStrong" style={styles.label}>
        {label}
      </AppText>
      <View
        style={[
          styles.inputWrap,
          focused && styles.inputWrapFocused,
          error !== undefined && error !== null && styles.inputWrapError,
          !editable && styles.inputWrapDisabled,
        ]}
      >
        <TextInput
          {...rest}
          editable={editable}
          secureTextEntry={secureTextEntry ? hidden : false}
          placeholderTextColor={Colors.mutedSoft}
          selectionColor={Colors.accent}
          onFocus={(event): void => {
            setFocused(true)
            onFocus?.(event)
          }}
          onBlur={(event): void => {
            setFocused(false)
            onBlur?.(event)
          }}
          style={[
            styles.input,
            hasAccessory && styles.inputWithAccessory,
            inputStyle,
          ]}
        />
        {showEye && (
          <View style={styles.accessory}>
            <IconButton
              name={hidden ? 'eye-outline' : 'eye-off-outline'}
              accessibilityLabel={hidden ? 'Tampilkan kata sandi' : 'Sembunyikan kata sandi'}
              onPress={(): void => setHidden((current: boolean): boolean => !current)}
              variant="ghost"
              size={36}
              color={Colors.muted}
            />
          </View>
        )}
        {trailing !== undefined && <View style={styles.accessory}>{trailing}</View>}
      </View>
      {error !== undefined && error !== null && error.length > 0 ? (
        <AppText variant="small" color={Colors.dangerText} style={styles.helper}>
          {error}
        </AppText>
      ) : hint !== undefined ? (
        <AppText variant="small" style={styles.helper}>
          {hint}
        </AppText>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  label: {
    fontSize: 13,
    color: Colors.text,
  },
  inputWrap: {
    position: 'relative',
    justifyContent: 'center',
    backgroundColor: Colors.field,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
  },
  inputWrapFocused: {
    borderColor: Colors.accent,
    backgroundColor: '#0b182b',
  },
  inputWrapError: {
    borderColor: 'rgba(251, 113, 133, 0.7)',
  },
  inputWrapDisabled: {
    opacity: 0.6,
  },
  input: {
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 11,
    color: Colors.text,
    fontSize: 15,
    fontFamily: Fonts.sans,
  },
  inputWithAccessory: {
    paddingRight: 48,
  },
  accessory: {
    position: 'absolute',
    right: 6,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
  helper: {
    lineHeight: 17,
  },
})

export default TextField
