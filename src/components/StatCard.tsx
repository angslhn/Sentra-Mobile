import { Ionicons } from '@expo/vector-icons'
import { StyleSheet, View } from 'react-native'

import { Colors, Radius, Shadows } from '@/constants/theme'

import { AppText } from './ui/AppText'

import type { ComponentProps, ReactElement } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'

export type StatCardProps = {
  label: string
  value: string | number
  hint: string
  icon: ComponentProps<typeof Ionicons>['name']
  tone?: 'accent' | 'success' | 'warning' | 'info'
  style?: StyleProp<ViewStyle>
}

const TONE_COLORS: Record<NonNullable<StatCardProps['tone']>, { icon: string; background: string; border: string }> = {
  accent: {
    icon: Colors.cyan,
    background: 'rgba(56, 189, 248, 0.14)',
    border: Colors.borderGlass,
  },
  success: {
    icon: Colors.success,
    background: Colors.successBg,
    border: 'rgba(52, 211, 153, 0.28)',
  },
  warning: {
    icon: Colors.warning,
    background: Colors.warningBg,
    border: 'rgba(251, 191, 36, 0.28)',
  },
  info: {
    icon: Colors.info,
    background: Colors.infoBg,
    border: 'rgba(96, 165, 250, 0.28)',
  },
}

/**
 * Kartu ringkasan bernilai tunggal untuk grid statistik beranda.
 *
 * @param label - judul metrik.
 * @param value - angka atau teks utama yang ditonjolkan.
 * @param hint - keterangan kecil di bawah nilai.
 * @param icon - ikon Ionicons di sudut kanan atas.
 * @param tone - warna aksen ikon, default `accent`.
 */
export const StatCard = ({
  label,
  value,
  hint,
  icon,
  tone = 'accent',
  style,
}: StatCardProps): ReactElement => {
  const palette = TONE_COLORS[tone]

  return (
    <View style={[styles.card, style]}>
      <View style={styles.head}>
        <AppText variant="caption" style={styles.label} numberOfLines={1}>
          {label}
        </AppText>
        <View
          style={[
            styles.iconBox,
            { backgroundColor: palette.background, borderColor: palette.border },
          ]}
        >
          <Ionicons name={icon} size={16} color={palette.icon} />
        </View>
      </View>
      <AppText variant="title" style={styles.value}>
        {value}
      </AppText>
      <AppText variant="small" style={styles.hint} numberOfLines={1}>
        {hint}
      </AppText>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    flexGrow: 1,
    flexBasis: '47%',
    minWidth: 140,
    backgroundColor: Colors.panel,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    padding: 14,
    gap: 4,
    ...Shadows.card,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  label: {
    flex: 1,
    fontSize: 10,
  },
  iconBox: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  value: {
    fontSize: 26,
    lineHeight: 32,
    fontVariant: ['tabular-nums'],
  },
  hint: {
    fontSize: 11.5,
  },
})

export default StatCard
