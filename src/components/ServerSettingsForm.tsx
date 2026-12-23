import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { Colors, Radius } from '@/constants/theme'
import { toErrorMessage } from '@/helpers/apiError'
import { getApiBaseUrl } from '@/lib/http'
import { persistApiUrl } from '@/lib/apiUrl'

import { Banner } from './ui/Banner'
import { Button } from './ui/Button'
import { TextField } from './ui/TextField'
import { AppText } from './ui/AppText'

import type { ReactElement } from 'react'

export type ServerSettingsFormProps = {
  onSaved?: (url: string) => void | Promise<void>
  submitLabel?: string
}

/**
 * Form alamat server API yang dipakai di layar masuk dan pengaturan.
 * Menyimpan URL ternormalisasi ke AsyncStorage dan memperbarui memori HTTP.
 *
 * @param onSaved - dipanggil setelah URL berhasil disimpan.
 * @param submitLabel - label tombol simpan.
 */
export const ServerSettingsForm = ({
  onSaved,
  submitLabel = 'Simpan alamat server',
}: ServerSettingsFormProps): ReactElement => {
  const [url, setUrl] = useState<string>(() => getApiBaseUrl())
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const activeUrl = getApiBaseUrl()

  const handleSave = async (): Promise<void> => {
    if (busy) return

    setBusy(true)
    setError(null)
    setNotice(null)

    try {
      const saved = await persistApiUrl(url)

      setUrl(saved)
      setNotice('Alamat server tersimpan.')
      await onSaved?.(saved)
    } catch (err: unknown) {
      setError(toErrorMessage(err, 'Gagal menyimpan alamat server.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <View style={styles.base}>
      <View style={styles.currentBox}>
        <AppText variant="caption">Alamat aktif</AppText>
        <AppText variant="mono" color={activeUrl.length > 0 ? Colors.cyan : Colors.muted}>
          {activeUrl.length > 0 ? activeUrl : 'Belum diatur'}
        </AppText>
      </View>

      <TextField
        label="Alamat server API"
        value={url}
        onChangeText={(text: string): void => {
          setUrl(text)
          if (error !== null) setError(null)
        }}
        placeholder="https://alamat-server/api"
        hint="Contoh: http://192.168.1.10:3000/api atau https://nama-host/api. Bila hanya mengisi origin, akhiran /api ditambahkan otomatis."
        keyboardType="url"
        autoCapitalize="none"
        autoCorrect={false}
        inputMode="url"
        returnKeyType="done"
        onSubmitEditing={(): void => {
          void handleSave()
        }}
        editable={!busy}
        error={error}
      />

      {notice !== null && <Banner tone="success">{notice}</Banner>}

      <Button
        label={busy ? 'Menyimpan...' : submitLabel}
        icon="server-outline"
        onPress={(): void => {
          void handleSave()
        }}
        loading={busy}
        block
      />
    </View>
  )
}

const styles = StyleSheet.create({
  base: {
    gap: 14,
  },
  currentBox: {
    gap: 4,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: Radius.md,
    backgroundColor: Colors.field,
    borderWidth: 1,
    borderColor: Colors.border,
  },
})

export default ServerSettingsForm
