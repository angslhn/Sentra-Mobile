import { ActivityIndicator, StyleSheet, View } from 'react-native'

import { Colors } from '@/constants/theme'

import { AppText } from './AppText'

import type { ReactElement } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'

export type SpinnerProps = {
  label?: string
  style?: StyleProp<ViewStyle>
}

/**
 * Indikator memuat di tengah area dengan label opsional.
 *
 * @param label - keterangan di bawah indikator.
 */
export const Spinner = ({ label, style }: SpinnerProps): ReactElement => (
  <View style={[styles.base, style]}>
    <ActivityIndicator size="large" color={Colors.accent} />
    {label !== undefined && (
      <AppText variant="small" style={styles.label}>
        {label}
      </AppText>
    )}
  </View>
)

const styles = StyleSheet.create({
  base: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 32,
  },
  label: {
    textAlign: 'center',
  },
})

export default Spinner
