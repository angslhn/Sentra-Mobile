import { useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'

import { Colors } from '@/constants/theme'
import { displayValue, formatDateTime, formatRelativeTime } from '@/helpers/format'
import { commandStatusLabel, commandTypeLabel } from '@/helpers/labels'

import { AppText } from './ui/AppText'
import { Badge } from './ui/Badge'

import type { ReactElement } from 'react'
import type { LayoutChangeEvent } from 'react-native'
import type { BadgeTone } from './ui/Badge'
import type { Command, CommandStatus } from '@/@types/api'

export type CommandListProps = {
  commands: Command[]
  limit?: number
}

const STATUS_TONE: Record<CommandStatus, BadgeTone> = {
  pending: 'warning',
  sent: 'info',
  done: 'success',
  failed: 'danger',
  expired: 'neutral',
}

const summarizeParams = (params: Record<string, unknown>): string => {
  const entries = Object.entries(params)

  if (entries.length === 0) return '—'

  return entries
    .map(([key, value]: [string, unknown]): string => `${key}=${displayValue(value)}`)
    .join(', ')
}

/**
 * Daftar perintah terakhir perangkat beserta status pengirimannya.
 * Hanya `limit` baris teratas yang terlihat; sisanya dapat digulir di dalam
 * daftar agar halaman detail tidak memanjang.
 *
 * @param commands - daftar command terbaru lebih dulu.
 * @param limit - jumlah baris yang terlihat sebelum daftar digulir; default 10.
 */
export const CommandList = ({ commands, limit = 10 }: CommandListProps): ReactElement => {
  const [visibleHeight, setVisibleHeight] = useState<number | null>(null)

  if (commands.length === 0) {
    return <AppText variant="small">Belum ada perintah untuk perangkat ini.</AppText>
  }

  const hasOverflow = commands.length > limit
  const hiddenCount = commands.length - limit

  const handleItemLayout = (index: number, event: LayoutChangeEvent): void => {
    if (index !== limit - 1) return
    setVisibleHeight(event.nativeEvent.layout.y + event.nativeEvent.layout.height)
  }

  const rows = commands.map((command: Command, index: number): ReactElement => (
    <View
      key={command.id}
      style={[styles.item, index === 0 && styles.firstItem]}
      onLayout={index === limit - 1 ? (event: LayoutChangeEvent): void => handleItemLayout(index, event) : undefined}
    >
      <View style={styles.itemHead}>
        <AppText variant="smallStrong" style={styles.type}>
          {commandTypeLabel[command.type]}
        </AppText>
        <Badge tone={STATUS_TONE[command.status]}>{commandStatusLabel[command.status]}</Badge>
        <AppText
          variant="small"
          style={styles.time}
          accessibilityLabel={formatDateTime(command.created_at)}
        >
          {formatRelativeTime(command.created_at)}
        </AppText>
      </View>
      <AppText variant="mono" color={Colors.muted} style={styles.params} numberOfLines={2}>
        {summarizeParams(command.params)}
      </AppText>
      {command.failure_reason !== null && command.failure_reason.length > 0 && (
        <AppText variant="small" color={Colors.dangerText} numberOfLines={2}>
          {command.failure_reason}
        </AppText>
      )}
    </View>
  ))

  if (!hasOverflow) {
    return <View style={styles.list}>{rows}</View>
  }

  return (
    <View style={styles.wrapper}>
      <ScrollView
        style={[styles.scroll, visibleHeight !== null && { maxHeight: visibleHeight }]}
        contentContainerStyle={[styles.list, styles.scrollList]}
        nestedScrollEnabled
        showsVerticalScrollIndicator
        persistentScrollbar
      >
        {rows}
      </ScrollView>
      <AppText variant="small" color={Colors.muted} style={styles.hint}>
        Geser daftar untuk melihat {hiddenCount} perintah lainnya.
      </AppText>
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 8,
  },
  scroll: {
    flexGrow: 0,
  },
  list: {
    gap: 0,
  },
  // Sisakan ruang agar teks waktu di kanan tidak tertutup scrollbar vertikal.
  scrollList: {
    paddingRight: 3,
  },
  item: {
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(30, 48, 80, 0.65)',
    gap: 4,
  },
  firstItem: {
    borderTopWidth: 0,
    paddingTop: 0,
  },
  itemHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  type: {
    flexShrink: 1,
  },
  time: {
    marginLeft: 'auto',
    fontSize: 11.5,
  },
  params: {
    fontSize: 12,
    lineHeight: 17,
  },
  hint: {
    fontSize: 11.5,
  },
})

export default CommandList
