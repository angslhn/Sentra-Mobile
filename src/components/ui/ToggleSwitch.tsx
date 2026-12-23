import { Pressable, StyleSheet, View } from 'react-native'

import { Colors } from '@/constants/theme'

import type { ReactElement } from 'react'

export type ToggleSwitchProps = {
  value: boolean
  onValueChange: (next: boolean) => void
  disabled?: boolean
  accessibilityLabel?: string
  testID?: string
}

/**
 * Saklar on/off kustom agar warna dan ukurannya konsisten dengan tema gelap.
 *
 * @param value - kondisi saklar saat ini.
 * @param onValueChange - dipanggil dengan nilai kebalikan saat ditekan.
 */
export const ToggleSwitch = ({
  value,
  onValueChange,
  disabled = false,
  accessibilityLabel,
  testID,
}: ToggleSwitchProps): ReactElement => (
  <Pressable
    testID={testID}
    accessibilityRole="switch"
    accessibilityLabel={accessibilityLabel}
    accessibilityState={{ checked: value, disabled }}
    disabled={disabled}
    hitSlop={8}
    onPress={(): void => onValueChange(!value)}
    style={[styles.track, value && styles.trackOn, disabled && styles.disabled]}
  >
    <View style={[styles.knob, value && styles.knobOn]} />
  </Pressable>
)

const styles = StyleSheet.create({
  track: {
    width: 48,
    height: 28,
    borderRadius: 14,
    padding: 3,
    backgroundColor: Colors.field,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    justifyContent: 'center',
  },
  trackOn: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  disabled: {
    opacity: 0.5,
  },
  knob: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.muted,
  },
  knobOn: {
    backgroundColor: Colors.onAccent,
    transform: [{ translateX: 20 }],
  },
})

export default ToggleSwitch
