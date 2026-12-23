import { StyleSheet, View } from 'react-native'

import { Colors, Radius } from '@/constants/theme'
import { formatRelativeTime } from '@/helpers/format'

import { ChatActionCard } from './ChatActionCard'
import { AppText } from './ui/AppText'
import { Button } from './ui/Button'

import type { ReactElement } from 'react'
import type { ChatMessage } from '@/@types/api'

export type ChatMessageBubbleProps = {
  message: ChatMessage
  busy: boolean
  resolving: boolean
  onConfirm: (messageId: string) => void
  onCancel: (messageId: string) => void
}

/**
 * Satu gelembung percakapan. Pesan asisten yang membawa usulan aksi
 * menampilkan kartu aksi beserta tombol konfirmasi dan batal.
 *
 * @param message - pesan pengguna atau asisten dari API.
 * @param busy - menonaktifkan tombol saat aksi lain sedang diproses.
 * @param resolving - menandai pesan ini sedang dikonfirmasi atau dibatalkan.
 * @param onConfirm - konfirmasi dan kirim seluruh aksi usulan.
 * @param onCancel - batalkan seluruh aksi usulan.
 */
export const ChatMessageBubble = ({
  message,
  busy,
  resolving,
  onConfirm,
  onCancel,
}: ChatMessageBubbleProps): ReactElement => {
  const isUser = message.role === 'user'
  const hasProposed = message.actions.some(
    (action): boolean => action.status === 'proposed',
  )

  return (
    <View style={[styles.row, isUser ? styles.rowUser : styles.rowAssistant]}>
      <View
        style={[
          styles.content,
          isUser ? styles.contentUser : styles.contentAssistant,
          message.actions.length > 0 && styles.contentWithActions,
        ]}
      >
        <View style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleAssistant]}>
          <AppText variant="body" style={styles.text}>
            {message.content}
          </AppText>
        </View>

        {message.actions.length > 0 && (
          <View style={styles.actions}>
            {message.actions.map(
              (action): ReactElement => <ChatActionCard key={action.id} action={action} />,
            )}
            {hasProposed && (
              <View style={styles.actionButtons}>
                <Button
                  label="Batal"
                  size="sm"
                  variant="subtle"
                  disabled={busy}
                  onPress={(): void => onCancel(message.id)}
                />
                <Button
                  label={resolving ? 'Memproses...' : 'Konfirmasi & Kirim'}
                  size="sm"
                  loading={resolving}
                  disabled={busy}
                  onPress={(): void => onConfirm(message.id)}
                />
              </View>
            )}
          </View>
        )}

        <AppText variant="small" style={[styles.time, isUser && styles.timeUser]}>
          {formatRelativeTime(message.created_at)}
        </AppText>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
  rowUser: {
    justifyContent: 'flex-end',
  },
  rowAssistant: {
    justifyContent: 'flex-start',
  },
  content: {
    maxWidth: '88%',
    gap: 5,
  },
  contentUser: {
    alignItems: 'flex-end',
  },
  contentAssistant: {
    alignItems: 'flex-start',
  },
  contentWithActions: {
    width: '88%',
  },
  bubble: {
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingVertical: 9,
    paddingHorizontal: 12,
  },
  bubbleUser: {
    backgroundColor: 'rgba(56, 189, 248, 0.14)',
    borderColor: Colors.borderGlass,
  },
  bubbleAssistant: {
    backgroundColor: Colors.panelAlt,
    borderColor: Colors.border,
  },
  text: {
    fontSize: 13.5,
    lineHeight: 20,
  },
  actions: {
    alignSelf: 'stretch',
    gap: 6,
  },
  actionButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: 8,
  },
  time: {
    fontSize: 11,
  },
  timeUser: {
    textAlign: 'right',
  },
})

export default ChatMessageBubble
