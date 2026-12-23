import { Ionicons } from '@expo/vector-icons'
import { StyleSheet, View } from 'react-native'

import { Colors, Radius } from '@/constants/theme'
import { alertKindLabel } from '@/helpers/alerts'
import { formatDateTime, formatRelativeTime } from '@/helpers/format'

import { AppText } from './ui/AppText'
import { Badge } from './ui/Badge'

import type { ComponentProps, ReactElement } from 'react'
import type { AlertKind, AlertRecord } from '@/helpers/alerts'

export type AlertHistoryCardProps = {
  record: AlertRecord
  active?: boolean
}

type AlertPalette = {
  border: string
  background: string
  iconBackground: string
  iconColor: string
  icon: ComponentProps<typeof Ionicons>['name']
}

const PALETTES: Record<AlertKind, AlertPalette> = {
  fire: {
    border: 'rgba(251, 113, 133, 0.42)',
    background: 'rgba(251, 113, 133, 0.09)',
    iconBackground: 'rgba(251, 113, 133, 0.18)',
    iconColor: Colors.dangerText,
    icon: 'flame',
  },
  earthquake: {
    border: 'rgba(251, 191, 36, 0.42)',
    background: 'rgba(251, 191, 36, 0.08)',
    iconBackground: 'rgba(251, 191, 36, 0.18)',
    iconColor: Colors.warningText,
    icon: 'pulse',
  },
}

/**
 * Kartu satu peringatan kebakaran atau gempa untuk daftar aktif maupun riwayat.
 *
 * @param record - data peringatan.
 * @param active - `true` bila peringatan masih aktif saat ini.
 */
export const AlertHistoryCard = ({ record, active = false }: AlertHistoryCardProps): ReactElement => {
  const palette = PALETTES[record.kind]

  return (
    <View style={[styles.card, { borderColor: palette.border, backgroundColor: palette.background }]}>
      <View style={styles.head}>
        <View style={[styles.iconBox, { backgroundColor: palette.iconBackground }]}>
          <Ionicons name={palette.icon} size={20} color={palette.iconColor} />
        </View>
        <View style={styles.headText}>
          <AppText variant="bodyStrong" style={styles.title} numberOfLines={2}>
            {record.title}
          </AppText>
          <AppText variant="small" numberOfLines={1}>
            {record.deviceName} • {formatRelativeTime(record.detectedAt)}
          </AppText>
        </View>
        {active && (
          <Badge tone={record.kind === 'fire' ? 'danger' : 'warning'}>Aktif</Badge>
        )}
      </View>

      <AppText
        variant="small"
        color={Colors.text}
        style={styles.body}
        numberOfLines={active ? undefined : 4}
      >
        {record.body}
      </AppText>

      <View style={styles.foot}>
        <Badge tone={record.kind === 'fire' ? 'danger' : 'warning'}>
          {alertKindLabel[record.kind]}
        </Badge>
        {record.source === 'test' && <Badge tone="info">Uji</Badge>}
        {record.channel !== null && (
          <AppText variant="mono" color={Colors.muted} style={styles.channel}>
            {record.channel}
          </AppText>
        )}
        <AppText variant="small" style={styles.time}>
          {formatDateTime(record.detectedAt)}
        </AppText>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: 14,
    gap: 9,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headText: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 14.5,
    lineHeight: 20,
  },
  body: {
    lineHeight: 19,
  },
  foot: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  channel: {
    fontSize: 11.5,
  },
  time: {
    marginLeft: 'auto',
    fontSize: 11,
  },
})

export default AlertHistoryCard
