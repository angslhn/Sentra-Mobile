import { StyleSheet, View } from 'react-native'

import { Colors, Radius } from '@/constants/theme'
import {
  chatActionStatusLabel,
  chatActionStatusTone,
  describeChatAction,
} from '@/helpers/chat'

import { AppText } from './ui/AppText'
import { Badge } from './ui/Badge'

import type { ReactElement } from 'react'
import type { ChatAction } from '@/@types/api'

export type ChatActionCardProps = {
  action: ChatAction
}

/**
 * Kartu satu aksi usulan: perangkat, channel, nilai, dan statusnya.
 *
 * @param action - aksi usulan dari balasan asisten.
 */
export const ChatActionCard = ({ action }: ChatActionCardProps): ReactElement => {
  const lines = describeChatAction(action)
  const title = lines[0] ?? action.device_id

  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <AppText variant="smallStrong" style={styles.title}>
          {title}
        </AppText>
        <Badge tone={chatActionStatusTone[action.status]}>
          {chatActionStatusLabel[action.status]}
        </Badge>
      </View>
      {lines.slice(1).map(
        (line: string, index: number): ReactElement => (
          <AppText key={`${line}-${index}`} variant="small" style={styles.detail}>
            {line}
          </AppText>
        ),
      )}
      {action.status === 'failed' && action.failure_reason !== null && (
        <AppText variant="small" color={Colors.dangerText}>
          {action.failure_reason}
        </AppText>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.field,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: 10,
    gap: 4,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 6,
  },
  title: {
    flexShrink: 1,
  },
  detail: {
    color: Colors.muted,
  },
})

export default ChatActionCard
