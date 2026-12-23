import { StyleSheet, View } from 'react-native'

import { AppText } from './AppText'

import type { ReactElement, ReactNode } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'

export type PageHeaderProps = {
  eyebrow: string
  title: string
  description?: string
  right?: ReactNode
  style?: StyleProp<ViewStyle>
}

/**
 * Header standar layar tab dengan eyebrow, judul, deskripsi, dan aksi kanan.
 *
 * @param eyebrow - label kecil berwarna cyan di atas judul.
 * @param title - judul utama halaman.
 * @param description - kalimat penjelas opsional.
 * @param right - elemen opsional di sisi kanan header.
 */
export const PageHeader = ({
  eyebrow,
  title,
  description,
  right,
  style,
}: PageHeaderProps): ReactElement => (
  <View style={[styles.row, style]}>
    <View style={styles.text}>
      <AppText variant="eyebrow">{eyebrow}</AppText>
      <AppText variant="title">{title}</AppText>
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
    alignItems: 'flex-start',
    gap: 12,
  },
  text: {
    flex: 1,
    gap: 4,
  },
  description: {
    lineHeight: 19,
  },
  right: {
    flexShrink: 0,
    paddingTop: 2,
  },
})

export default PageHeader
