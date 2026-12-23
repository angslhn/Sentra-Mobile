import { StyleSheet, View } from 'react-native'

import { Colors, Radius, Shadows } from '@/constants/theme'

import { AppText } from './AppText'

import type { ReactElement, ReactNode } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'

export type SectionCardProps = {
  title?: string
  description?: string
  actions?: ReactNode
  children: ReactNode
  style?: StyleProp<ViewStyle>
  contentStyle?: StyleProp<ViewStyle>
}

/**
 * Kartu panel dengan judul, deskripsi, dan area aksi opsional.
 *
 * @param title - judul kartu.
 * @param description - keterangan singkat di bawah judul.
 * @param actions - elemen di sisi kanan header (mis. badge atau tombol).
 */
export const SectionCard = ({
  title,
  description,
  actions,
  children,
  style,
  contentStyle,
}: SectionCardProps): ReactElement => {
  const hasHeader = title !== undefined || description !== undefined || actions !== undefined

  return (
    <View style={[styles.card, style]}>
      {hasHeader && (
        <View style={styles.header}>
          <View style={styles.headerText}>
            {title !== undefined && <AppText variant="section">{title}</AppText>}
            {description !== undefined && (
              <AppText variant="small" style={styles.description}>
                {description}
              </AppText>
            )}
          </View>
          {actions !== undefined && <View style={styles.actions}>{actions}</View>}
        </View>
      )}
      <View style={[hasHeader && styles.content, contentStyle]}>{children}</View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.panel,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    padding: 16,
    ...Shadows.card,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  headerText: {
    flex: 1,
    gap: 3,
  },
  description: {
    lineHeight: 17,
  },
  actions: {
    flexShrink: 0,
  },
  content: {
    marginTop: 14,
  },
})

export default SectionCard
