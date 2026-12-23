import { Modal, Pressable, StyleSheet, View } from 'react-native'

import { Colors, Radius, Shadows } from '@/constants/theme'

import { AppText } from './AppText'
import { Button } from './Button'

import type { ReactElement } from 'react'

export type ConfirmDialogProps = {
  visible: boolean
  title: string
  description: string
  confirmLabel: string
  cancelLabel?: string
  destructive?: boolean
  busy?: boolean
  onCancel: () => void
  onConfirm: () => void
}

/**
 * Dialog konfirmasi modal untuk aksi yang perlu persetujuan pengguna.
 *
 * @param visible - menentukan dialog ditampilkan.
 * @param busy - menonaktifkan kedua tombol selama aksi berjalan.
 * @param destructive - memakai gaya tombol bahaya untuk aksi merusak.
 */
export const ConfirmDialog = ({
  visible,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Batal',
  destructive = false,
  busy = false,
  onCancel,
  onConfirm,
}: ConfirmDialogProps): ReactElement => (
  <Modal
    visible={visible}
    transparent
    animationType="fade"
    statusBarTranslucent
    onRequestClose={(): void => {
      if (!busy) onCancel()
    }}
  >
    <View style={styles.overlay}>
      <Pressable
        style={StyleSheet.absoluteFill}
        accessibilityLabel="Tutup dialog"
        disabled={busy}
        onPress={onCancel}
      />
      <View style={styles.card} accessibilityViewIsModal>
        <AppText variant="heading">{title}</AppText>
        <AppText variant="small" style={styles.description}>
          {description}
        </AppText>
        <View style={styles.actions}>
          <Button
            label={cancelLabel}
            variant="subtle"
            onPress={onCancel}
            disabled={busy}
            style={styles.action}
          />
          <Button
            label={confirmLabel}
            variant={destructive ? 'danger' : 'primary'}
            onPress={onConfirm}
            loading={busy}
            style={styles.action}
          />
        </View>
      </View>
    </View>
  </Modal>
)

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: Colors.panel,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    borderRadius: Radius.lg,
    padding: 20,
    gap: 10,
    ...Shadows.card,
  },
  description: {
    lineHeight: 20,
    fontSize: 13.5,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  action: {
    flex: 1,
  },
})

export default ConfirmDialog
