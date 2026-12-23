import { Ionicons } from '@expo/vector-icons'
import { StyleSheet, View } from 'react-native'

import { Colors, Radius } from '@/constants/theme'

import { AppText } from './AppText'

import type { ComponentProps, ReactElement, ReactNode } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'

export type EmptyStateProps = {
  icon?: ComponentProps<typeof Ionicons>['name']
  title: string
  description?: string
  action?: ReactNode
  style?: StyleProp<ViewStyle>
}

/**
 * Tampilan kosong dengan ikon, judul, deskripsi, dan aksi opsional.
 *
 * @param icon - ikon Ionicons di dalam lingkaran, default `file-tray-outline`.
 */
export const EmptyState = ({
  icon = 'file-tray-outline',
  title,
  description,
  action,
  style,
}: EmptyStateProps): ReactElement => (
  <View style={[styles.base, style]}>
    <View style={styles.iconCircle}>
      <Ionicons name={icon} size={26} color={Colors.cyan} />
    </View>
    <AppText variant="section" style={styles.center}>
      {title}
    </AppText>
    {description !== undefined && (
      <AppText variant="small" style={[styles.center, styles.description]}>
        {description}
      </AppText>
    )}
    {action !== undefined && <View style={styles.action}>{action}</View>}
  </View>
)

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    paddingVertical: 26,
    paddingHorizontal: 18,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: Colors.borderStrong,
    backgroundColor: 'rgba(16, 28, 49, 0.55)',
  },
  iconCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    borderWidth: 1,
    borderColor: Colors.borderGlass,
    marginBottom: 12,
  },
  center: {
    textAlign: 'center',
  },
  description: {
    marginTop: 5,
    maxWidth: 320,
  },
  action: {
    marginTop: 14,
    alignSelf: 'stretch',
  },
})

export default EmptyState
