import { useEffect, useRef, useState } from 'react'
import { Ionicons } from '@expo/vector-icons'
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native'

import { ChatMessageBubble } from '@/components/ChatMessageBubble'
import { AppText } from '@/components/ui/AppText'
import { Banner } from '@/components/ui/Banner'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { EmptyState } from '@/components/ui/EmptyState'
import { IconButton } from '@/components/ui/IconButton'
import { PageHeader } from '@/components/ui/PageHeader'
import { Screen } from '@/components/ui/Screen'
import { Spinner } from '@/components/ui/Spinner'
import { Colors, Fonts, Radius } from '@/constants/theme'
import { toErrorMessage } from '@/helpers/apiError'
import { formatRelativeTime } from '@/helpers/format'
import * as ChatService from '@/services/chat'

import type { ReactElement } from 'react'
import type { ScrollViewInstance, ViewStyle } from 'react-native'
import type { ChatConversation, ChatMessage } from '@/@types/api'

type ChatView = 'chat' | 'history'
type DeleteTarget = ChatConversation | 'all' | null

const MAX_MESSAGE_LENGTH = 1000

/**
 * Layar agen asisten: percakapan teks dengan backend AI Sentra, riwayat
 * percakapan, serta konfirmasi eksplisit sebelum aksi aktuator dikirim.
 */
const AssistantScreen = (): ReactElement => {
  const [view, setView] = useState<ChatView>('chat')
  const [conversations, setConversations] = useState<ChatConversation[]>([])
  const [conversationId, setConversationId] = useState<string | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loadingMessages, setLoadingMessages] = useState(true)
  const [loadingHistory, setLoadingHistory] = useState(false)
  const [sending, setSending] = useState(false)
  const [resolvingMessageId, setResolvingMessageId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>(null)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const messageScrollRef = useRef<ScrollViewInstance>(null)

  useEffect((): (() => void) => {
    let cancelled = false

    const loadInitial = async (): Promise<void> => {
      setLoadingMessages(true)
      setError(null)

      try {
        const list = await ChatService.listConversations()

        if (cancelled) return

        setConversations(list)

        const latest = list[0]

        if (latest !== undefined) {
          setConversationId(latest.id)
          const history = await ChatService.listMessages(latest.id)

          if (cancelled) return

          setMessages(history)
        }
      } catch (err: unknown) {
        if (!cancelled) setError(toErrorMessage(err, 'Tidak dapat memuat riwayat percakapan.'))
      } finally {
        if (!cancelled) setLoadingMessages(false)
      }
    }

    void loadInitial()

    return (): void => {
      cancelled = true
    }
  }, [])

  const handleShowHistory = (): void => {
    setView('history')
    setError(null)
    setNotice(null)
    setLoadingHistory(true)

    void ChatService.listConversations()
      .then((list: ChatConversation[]): void => {
        setConversations(list)
      })
      .catch((err: unknown): void => {
        setError(toErrorMessage(err, 'Tidak dapat memuat daftar percakapan.'))
      })
      .finally((): void => {
        setLoadingHistory(false)
      })
  }

  const handleBackToChat = (): void => {
    setView('chat')
    setError(null)
    setNotice(null)
  }

  const handleNewChat = (): void => {
    if (sending || loadingMessages) return

    setConversationId(null)
    setMessages([])
    setInput('')
    setError(null)
    setNotice(null)
    setView('chat')
  }

  const handleSelectConversation = async (id: string): Promise<void> => {
    if (loadingMessages || sending || deleting) return

    setView('chat')
    setConversationId(id)
    setMessages([])
    setInput('')
    setLoadingMessages(true)
    setError(null)
    setNotice(null)

    try {
      const history = await ChatService.listMessages(id)
      setMessages(history)
    } catch (err: unknown) {
      setConversationId(null)
      setError(toErrorMessage(err, 'Tidak dapat memuat percakapan.'))
    } finally {
      setLoadingMessages(false)
    }
  }

  const handleRequestDelete = (target: DeleteTarget): void => {
    setError(null)
    setNotice(null)
    setDeleteTarget(target)
  }

  const handleCancelDelete = (): void => {
    if (deleting) return
    setDeleteTarget(null)
  }

  const handleConfirmDelete = async (): Promise<void> => {
    if (deleteTarget === null || deleting) return

    setDeleting(true)
    setError(null)
    setNotice(null)

    try {
      if (deleteTarget === 'all') {
        await ChatService.deleteAllConversations()
        setConversations([])
        setConversationId(null)
        setMessages([])
        setNotice('Semua riwayat percakapan berhasil dihapus.')
      } else {
        const targetId = deleteTarget.id

        await ChatService.deleteConversation(targetId)
        setConversations((current: ChatConversation[]): ChatConversation[] =>
          current.filter((item: ChatConversation): boolean => item.id !== targetId),
        )

        if (conversationId === targetId) {
          setConversationId(null)
          setMessages([])
        }

        setNotice('Percakapan berhasil dihapus.')
      }
    } catch (err: unknown) {
      setError(toErrorMessage(err, 'Gagal menghapus riwayat percakapan.'))
    } finally {
      setDeleting(false)
      setDeleteTarget(null)
    }
  }

  const handleSend = async (): Promise<void> => {
    const text = input.trim()

    if (text.length === 0 || sending || loadingMessages) return

    setSending(true)
    setError(null)
    setNotice(null)

    try {
      let activeConversationId = conversationId

      if (activeConversationId === null) {
        const created = await ChatService.createConversation()
        activeConversationId = created.id
        setConversationId(created.id)
      }

      const result = await ChatService.sendMessage(activeConversationId, text)

      setMessages((current: ChatMessage[]): ChatMessage[] => [
        ...current,
        result.user_message,
        result.assistant_message,
      ])
      setInput('')

      try {
        const list = await ChatService.listConversations()
        setConversations(list)
      } catch {
        // Daftar riwayat dimuat ulang saat tab riwayat dibuka.
      }
    } catch (err: unknown) {
      setError(toErrorMessage(err, 'Gagal mengirim pesan ke asisten.'))
    } finally {
      setSending(false)
    }
  }

  const handleConfirm = async (messageId: string): Promise<void> => {
    if (conversationId === null || resolvingMessageId !== null || sending) return

    setResolvingMessageId(messageId)
    setError(null)
    setNotice(null)

    try {
      const result = await ChatService.confirmActions(conversationId, messageId)

      setMessages((current: ChatMessage[]): ChatMessage[] =>
        current.map((message: ChatMessage): ChatMessage =>
          message.id === messageId ? result.message : message,
        ),
      )

      if (result.failed_count > 0) {
        setError(
          `${result.confirmed_count} perintah terkirim, ${result.failed_count} gagal. Periksa status aksi.`,
        )
      } else {
        setNotice(`${result.confirmed_count} perintah masuk antrean perangkat.`)
      }
    } catch (err: unknown) {
      setError(toErrorMessage(err, 'Gagal mengonfirmasi aksi.'))
    } finally {
      setResolvingMessageId(null)
    }
  }

  const handleCancel = async (messageId: string): Promise<void> => {
    if (conversationId === null || resolvingMessageId !== null || sending) return

    setResolvingMessageId(messageId)
    setError(null)
    setNotice(null)

    try {
      const updated = await ChatService.cancelActions(conversationId, messageId)

      setMessages((current: ChatMessage[]): ChatMessage[] =>
        current.map((message: ChatMessage): ChatMessage =>
          message.id === messageId ? updated : message,
        ),
      )
      setNotice('Aksi dibatalkan; tidak ada perintah yang dikirim.')
    } catch (err: unknown) {
      setError(toErrorMessage(err, 'Gagal membatalkan aksi.'))
    } finally {
      setResolvingMessageId(null)
    }
  }

  const typingText = input.trim()
  const composerDisabled = sending || loadingMessages

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Screen scroll={false} contentStyle={styles.screenContent}>
        {view === 'chat' ? (
          <>
            <PageHeader
              eyebrow="Asisten"
              title="Agen Asisten"
              description="Tanya kondisi perangkat atau minta asisten mengendalikan aktuator lewat percakapan."
              right={
                <View style={styles.headerActions}>
                  <IconButton
                    name="time-outline"
                    accessibilityLabel="Lihat riwayat percakapan"
                    disabled={composerDisabled || deleting}
                    onPress={handleShowHistory}
                  />
                  <IconButton
                    name="add-outline"
                    accessibilityLabel="Mulai percakapan baru"
                    disabled={composerDisabled || resolvingMessageId !== null}
                    onPress={handleNewChat}
                  />
                </View>
              }
            />

            <View style={styles.chatArea}>
              {loadingMessages ? (
                <Spinner label="Memuat percakapan..." />
              ) : (
                <ScrollView
                  ref={messageScrollRef}
                  style={styles.flex}
                  contentContainerStyle={[
                    styles.messages,
                    messages.length === 0 && !sending && styles.messagesEmpty,
                  ]}
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator={false}
                  onContentSizeChange={(): void => {
                    messageScrollRef.current?.scrollToEnd({ animated: true })
                  }}
                >
                  {messages.length === 0 && !sending ? (
                    <EmptyState
                      icon="chatbubble-ellipses-outline"
                      title="Mulai percakapan"
                      description="Contoh: “Nyalakan lampu dapur” atau “Bagaimana suhu ruangan sekarang?”"
                    />
                  ) : (
                    messages.map(
                      (message: ChatMessage): ReactElement => (
                        <ChatMessageBubble
                          key={message.id}
                          message={message}
                          busy={resolvingMessageId !== null || sending}
                          resolving={resolvingMessageId === message.id}
                          onConfirm={(id: string): void => {
                            void handleConfirm(id)
                          }}
                          onCancel={(id: string): void => {
                            void handleCancel(id)
                          }}
                        />
                      ),
                    )
                  )}

                  {sending && (
                    <>
                      <View style={[styles.typingRow, styles.typingRowUser]}>
                        <View style={[styles.typingBubble, styles.typingBubbleUser]}>
                          <AppText variant="body" style={styles.bubbleText}>
                            {typingText}
                          </AppText>
                        </View>
                      </View>
                      <View style={styles.typingRow}>
                        <View style={[styles.typingBubble, styles.typingBubbleAssistant]}>
                          <View style={styles.typingStatus}>
                            <ActivityIndicator size="small" color={Colors.cyan} />
                            <AppText variant="small" color={Colors.muted}>
                              Asisten sedang berpikir...
                            </AppText>
                          </View>
                        </View>
                      </View>
                    </>
                  )}
                </ScrollView>
              )}
            </View>

            <View style={styles.composer}>
              {error !== null && <Banner tone="error">{error}</Banner>}
              {notice !== null && <Banner tone="success">{notice}</Banner>}

              <View style={styles.inputRow}>
                <TextInput
                  value={input}
                  onChangeText={(text: string): void => {
                    setInput(text)
                    if (error !== null) setError(null)
                  }}
                  placeholder="Tulis pesan untuk asisten..."
                  placeholderTextColor={Colors.mutedSoft}
                  selectionColor={Colors.accent}
                  editable={!composerDisabled}
                  multiline
                  maxLength={MAX_MESSAGE_LENGTH}
                  style={[styles.input, composerDisabled && styles.inputDisabled]}
                  accessibilityLabel="Pesan untuk asisten"
                />
                <Button
                  label="Kirim"
                  icon="send-outline"
                  loading={sending}
                  disabled={sending || loadingMessages || input.trim().length === 0}
                  onPress={(): void => {
                    void handleSend()
                  }}
                />
              </View>

              <AppText variant="small" style={styles.composerHint}>
                Asisten hanya mengusulkan perintah. Perintah aktuator baru dikirim setelah Anda
                menekan Konfirmasi & Kirim.
              </AppText>
            </View>
          </>
        ) : (
          <>
            <PageHeader
              eyebrow="Riwayat"
              title="Riwayat Percakapan"
              description="Pilih percakapan untuk melanjutkan atau hapus riwayat yang tidak dipakai."
              right={
                <View style={styles.headerActions}>
                  <IconButton
                    name="arrow-back-outline"
                    accessibilityLabel="Kembali ke percakapan"
                    onPress={handleBackToChat}
                  />
                  {conversations.length > 0 && !loadingHistory && (
                    <IconButton
                      name="trash-outline"
                      variant="danger"
                      accessibilityLabel="Hapus semua riwayat percakapan"
                      disabled={deleting || loadingMessages || sending}
                      onPress={(): void => handleRequestDelete('all')}
                    />
                  )}
                </View>
              }
            />

            {error !== null && <Banner tone="error">{error}</Banner>}
            {notice !== null && <Banner tone="success">{notice}</Banner>}

            <View style={styles.historyBody}>
              {loadingHistory ? (
                <Spinner label="Memuat riwayat..." />
              ) : conversations.length === 0 ? (
                <EmptyState
                  icon="time-outline"
                  title="Belum ada riwayat"
                  description="Percakapan yang sudah berisi pesan akan muncul di sini."
                />
              ) : (
                <ScrollView
                  style={styles.flex}
                  contentContainerStyle={styles.historyList}
                  showsVerticalScrollIndicator={false}
                >
                  {conversations.map((conversation: ChatConversation): ReactElement => {
                    const title = conversation.title ?? 'Percakapan baru'
                    const rowDisabled = loadingMessages || deleting || sending

                    return (
                      <View key={conversation.id} style={styles.historyRow}>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Buka percakapan ${title}`}
                          accessibilityState={{ disabled: rowDisabled }}
                          disabled={rowDisabled}
                          onPress={(): void => {
                            void handleSelectConversation(conversation.id)
                          }}
                          style={({ pressed }): (ViewStyle | false)[] => [
                            styles.historyItem,
                            pressed && styles.historyItemPressed,
                            rowDisabled && styles.historyItemDisabled,
                          ]}
                        >
                          <View style={styles.historyIcon}>
                            <Ionicons
                              name="chatbubble-ellipses-outline"
                              size={18}
                              color={Colors.cyan}
                            />
                          </View>
                          <View style={styles.historyText}>
                            <AppText variant="bodyStrong" numberOfLines={1}>
                              {title}
                            </AppText>
                            <AppText variant="small">
                              {formatRelativeTime(conversation.updated_at)}
                            </AppText>
                          </View>
                          <Ionicons name="chevron-forward" size={16} color={Colors.mutedSoft} />
                        </Pressable>
                        <IconButton
                          name="trash-outline"
                          variant="danger"
                          size={38}
                          accessibilityLabel={`Hapus percakapan ${title}`}
                          disabled={rowDisabled}
                          onPress={(): void => handleRequestDelete(conversation)}
                        />
                      </View>
                    )
                  })}
                </ScrollView>
              )}
            </View>
          </>
        )}

        <ConfirmDialog
          visible={deleteTarget !== null}
          title={deleteTarget === 'all' ? 'Hapus semua riwayat?' : 'Hapus percakapan?'}
          description={
            deleteTarget === 'all'
              ? 'Seluruh riwayat percakapan asisten akan dihapus permanen dan tidak bisa dikembalikan.'
              : 'Percakapan ini beserta pesan dan usulan aksinya akan dihapus permanen. Perintah yang sudah terkirim ke perangkat tidak ikut terhapus.'
          }
          confirmLabel="Hapus"
          destructive
          busy={deleting}
          onCancel={handleCancelDelete}
          onConfirm={(): void => {
            void handleConfirmDelete()
          }}
        />
      </Screen>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  screenContent: {
    gap: 12,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chatArea: {
    flex: 1,
  },
  messages: {
    flexGrow: 1,
    gap: 12,
    paddingBottom: 4,
  },
  messagesEmpty: {
    justifyContent: 'center',
  },
  typingRow: {
    flexDirection: 'row',
  },
  typingRowUser: {
    justifyContent: 'flex-end',
  },
  typingBubble: {
    maxWidth: '88%',
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingVertical: 9,
    paddingHorizontal: 12,
  },
  typingBubbleUser: {
    backgroundColor: 'rgba(56, 189, 248, 0.14)',
    borderColor: Colors.borderGlass,
  },
  typingBubbleAssistant: {
    backgroundColor: Colors.panelAlt,
    borderColor: Colors.border,
  },
  bubbleText: {
    fontSize: 13.5,
    lineHeight: 20,
  },
  typingStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  composer: {
    gap: 8,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  input: {
    flex: 1,
    minHeight: 46,
    maxHeight: 120,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: Colors.text,
    fontSize: 14.5,
    lineHeight: 20,
    textAlignVertical: 'top',
    fontFamily: Fonts.sans,
    backgroundColor: Colors.field,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
  },
  inputDisabled: {
    opacity: 0.65,
  },
  composerHint: {
    fontSize: 11.5,
    lineHeight: 16,
    color: Colors.mutedSoft,
  },
  historyBody: {
    flex: 1,
  },
  historyList: {
    gap: 10,
    paddingBottom: 8,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  historyItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: Radius.md,
    backgroundColor: Colors.panel,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  historyItemPressed: {
    opacity: 0.8,
  },
  historyItemDisabled: {
    opacity: 0.55,
  },
  historyIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    borderWidth: 1,
    borderColor: Colors.borderGlass,
  },
  historyText: {
    flex: 1,
    gap: 2,
  },
})

export default AssistantScreen
