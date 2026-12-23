import { Ionicons } from '@expo/vector-icons'
import { Pressable, StyleSheet, View } from 'react-native'

import { Colors, Radius, Shadows } from '@/constants/theme'
import { formatRelativeTime } from '@/helpers/format'

import { Badge } from './ui/Badge'
import { AppText } from './ui/AppText'

import type { ReactElement } from 'react'
import type { ViewStyle } from 'react-native'
import type { Device } from '@/@types/api'

export type DeviceCardProps = {
  device: Device
  onPress: () => void
}

/**
 * Kartu ringkas satu perangkat pada beranda.
 *
 * @param device - data perangkat dari API.
 * @param onPress - membuka halaman detail perangkat.
 */
export const DeviceCard = ({ device, onPress }: DeviceCardProps): ReactElement => {
  const isOnline = device.is_active && device.online
  const statusLabel = !device.is_active ? 'Nonaktif' : device.online ? 'Online' : 'Offline'
  const statusTone = !device.is_active ? 'warning' : device.online ? 'success' : 'neutral'
  const dotColor = !device.is_active
    ? Colors.warning
    : device.online
      ? Colors.success
      : Colors.mutedSoft

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Buka detail perangkat ${device.name}`}
      onPress={onPress}
      style={({ pressed }): (ViewStyle | false)[] => [
        styles.card,
        pressed && { opacity: 0.82, transform: [{ scale: 0.992 }] },
      ]}
    >
      <View style={styles.head}>
        <View style={[styles.dot, { backgroundColor: dotColor }]} />
        <AppText variant="bodyStrong" style={styles.name} numberOfLines={1}>
          {device.name}
        </AppText>
        <Badge tone={statusTone}>{statusLabel}</Badge>
      </View>

      <View style={styles.metaRow}>
        <View style={styles.metaItem}>
          <Ionicons name="location-outline" size={13} color={Colors.muted} />
          <AppText variant="small" numberOfLines={1}>
            {device.zone_name ?? 'Tanpa zona'}
          </AppText>
        </View>
        <View style={styles.metaItem}>
          <Ionicons name="time-outline" size={13} color={Colors.muted} />
          <AppText variant="small" numberOfLines={1}>
            {formatRelativeTime(device.last_seen_at)}
          </AppText>
        </View>
      </View>

      <View style={styles.foot}>
        <AppText variant="mono" color={Colors.muted} style={styles.seq}>
          Paket #{device.last_seq}
        </AppText>
        <View style={styles.action}>
          <AppText variant="smallStrong" color={Colors.cyan}>
            Buka kontrol
          </AppText>
          <Ionicons name="chevron-forward" size={15} color={Colors.cyan} />
        </View>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.panel,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    padding: 15,
    gap: 10,
    ...Shadows.card,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  name: {
    flex: 1,
    fontSize: 15.5,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  foot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(30, 48, 80, 0.7)',
  },
  seq: {
    fontSize: 12,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
})

export default DeviceCard
