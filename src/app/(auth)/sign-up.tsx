import { useState } from 'react'
import { useRouter } from 'expo-router'
import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native'

import { BrandHeader } from '@/components/BrandHeader'
import { AppText } from '@/components/ui/AppText'
import { Banner } from '@/components/ui/Banner'
import { Button } from '@/components/ui/Button'
import { Screen } from '@/components/ui/Screen'
import { TextField } from '@/components/ui/TextField'
import { Colors, Fonts, Radius } from '@/constants/theme'
import { toErrorMessage } from '@/helpers/apiError'
import { copyText } from '@/helpers/clipboard'
import { useAuth } from '@/hooks/useAuth'

import type { ReactElement } from 'react'
import type { SignUpResult } from '@/@types/api'

/** Layar pendaftaran akun baru beserta tampilan kode recovery sekali saja. */
const SignUpScreen = (): ReactElement => {
  const router = useRouter()
  const { signIn, signUp } = useAuth()

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<SignUpResult | null>(null)
  const [copied, setCopied] = useState(false)

  const handleSubmit = async (): Promise<void> => {
    if (submitting) return

    const trimmedUsername = username.trim()

    if (trimmedUsername.length < 3 || trimmedUsername.length > 32) {
      setError('Nama pengguna harus 3–32 karakter.')
      return
    }

    if (password.length < 8 || password.length > 128) {
      setError('Kata sandi harus 8–128 karakter.')
      return
    }

    if (password !== confirmPassword) {
      setError('Konfirmasi kata sandi tidak cocok.')
      return
    }

    setError(null)
    setSubmitting(true)

    try {
      const created = await signUp({ username: trimmedUsername, password })

      setResult(created)
    } catch (err: unknown) {
      setError(toErrorMessage(err, 'Tidak dapat terhubung ke server.'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleCopy = async (): Promise<void> => {
    if (result === null) return

    const ok = await copyText(result.recoveryCode)

    setCopied(ok)

    if (!ok) setError('Gagal menyalin kode. Salin secara manual dari kotak kode.')
  }

  const handleContinue = async (): Promise<void> => {
    if (result === null || submitting) return

    setSubmitting(true)
    setError(null)

    try {
      await signIn({ username: username.trim(), password })
      router.replace('/')
    } catch (err: unknown) {
      setError(toErrorMessage(err, 'Akun dibuat, tetapi gagal masuk otomatis.'))
    } finally {
      setSubmitting(false)
    }
  }

  if (result !== null) {
    return (
      <Screen contentStyle={styles.content}>
        <BrandHeader subtitle="Simpan kode recovery Anda sebelum melanjutkan." />

        <View style={styles.card}>
          <View style={styles.cardHead}>
            <AppText variant="heading">Akun berhasil dibuat</AppText>
            <AppText variant="small">
              Kode recovery hanya ditampilkan sekali dan dipakai untuk memulihkan akses akun.
            </AppText>
          </View>

          <View style={styles.codeBox}>
            <AppText variant="code" selectable style={styles.code}>
              {result.recoveryCode}
            </AppText>
            <Button
              label={copied ? 'Tersalin' : 'Salin'}
              icon={copied ? 'checkmark-outline' : 'copy-outline'}
              size="sm"
              variant="ghost"
              onPress={(): void => {
                void handleCopy()
              }}
            />
          </View>

          {error !== null && <Banner tone="error">{error}</Banner>}

          <Button
            label={submitting ? 'Memproses...' : 'Saya sudah menyimpan, masuk'}
            icon="log-in-outline"
            onPress={(): void => {
              void handleContinue()
            }}
            loading={submitting}
            block
          />

          <Button
            label="Kembali ke halaman masuk"
            variant="ghost"
            onPress={(): void => {
              router.replace('/sign-in')
            }}
            disabled={submitting}
            block
          />
        </View>
      </Screen>
    )
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Screen contentStyle={styles.content}>
        <BrandHeader subtitle="Buat akun untuk memantau perangkat dan menerima peringatan." />

        <View style={styles.card}>
          <View style={styles.cardHead}>
            <AppText variant="heading">Daftar</AppText>
            <AppText variant="small">Buat akun dashboard Sentra baru.</AppText>
          </View>

          <TextField
            label="Nama pengguna"
            value={username}
            onChangeText={(text: string): void => {
              setUsername(text)
              if (error !== null) setError(null)
            }}
            placeholder="Mis. admin123"
            hint="3–32 karakter: huruf, angka, titik, garis bawah, atau tanda hubung."
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="username-new"
            textContentType="username"
            editable={!submitting}
          />

          <TextField
            label="Kata sandi"
            value={password}
            onChangeText={(text: string): void => {
              setPassword(text)
              if (error !== null) setError(null)
            }}
            placeholder="Buat kata sandi, min. 8 karakter"
            hint="Minimal 8 karakter."
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="new-password"
            textContentType="newPassword"
            editable={!submitting}
          />

          <TextField
            label="Ulangi kata sandi"
            value={confirmPassword}
            onChangeText={(text: string): void => {
              setConfirmPassword(text)
              if (error !== null) setError(null)
            }}
            placeholder="Ketik ulang kata sandi"
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="new-password"
            textContentType="newPassword"
            returnKeyType="done"
            editable={!submitting}
            onSubmitEditing={(): void => {
              void handleSubmit()
            }}
          />

          {error !== null && <Banner tone="error">{error}</Banner>}

          <Button
            label={submitting ? 'Memproses...' : 'Daftar'}
            icon="person-add-outline"
            onPress={(): void => {
              void handleSubmit()
            }}
            loading={submitting}
            block
          />

          <View style={styles.footer}>
            <AppText variant="small">Sudah punya akun? </AppText>
            <Button
              label="Masuk di sini"
              variant="ghost"
              size="sm"
              onPress={(): void => {
                router.replace('/sign-in')
              }}
            />
          </View>
        </View>
      </Screen>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    gap: 20,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: Colors.panel,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    padding: 18,
    gap: 14,
  },
  cardHead: {
    gap: 4,
  },
  codeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingLeft: 14,
    paddingRight: 6,
    borderRadius: Radius.md,
    backgroundColor: Colors.field,
    borderWidth: 1,
    borderColor: Colors.borderGlass,
  },
  code: {
    flex: 1,
    fontSize: 16,
    letterSpacing: 1.2,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 2,
  },
})

export default SignUpScreen
