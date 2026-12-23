import { StyleSheet, View } from 'react-native'

import { AppText } from './AppText'

import type { ReactElement, ReactNode } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'

export type SettingsRowProps = {
  title: string
  description?: string
  right?: ReactNode
  last?: boolean
  style?: StyleProp<ViewStyle>
}

/**
 * Satu baris pengaturan berisi judul, deskripsi, dan kontrol di sisi kanan.
 *
 * @param title - nama pengaturan.
 * @param description - penjelasan singkat perilaku pengaturan.
 * @param right - kontrol seperti saklar atau nilai status.
 * @param last - `true` untuk menghilangkan garis pemisah di bagian bawah.
 */
export const SettingsRow = ({
  title,
  description,
  right,
  last = false,
  style,
}: SettingsRowProps): ReactElement => (
  <View style={[styles.row, !last && styles.divider, style]}>
    <View style={styles.text}>
      <AppText variant="bodyStrong" style={styles.title}>
        {title}
      </AppText>
      {description !== undefined && (
        <AppText variant="small" style={styles.description}>
          {description}
        </AppText>
      )}
    </View>
    {right !== undefined && <View style={styles.right}>{right}</View>}
  </View>
)

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 11,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(30, 48, 80, 0.65)',
  },
  text: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 13.5,
    lineHeight: 19,
  },
  description: {
    lineHeight: 17,
  },
  right: {
    flexShrink: 0,
    alignItems: 'flex-end',
  },
})

export default SettingsRow
