import { useCallback, useState } from 'react'
import { Ionicons } from '@expo/vector-icons'
import { useFocusEffect, useRouter } from 'expo-router'
import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native'

import { BrandHeader } from '@/components/BrandHeader'
import { AppText } from '@/components/ui/AppText'
import { Banner } from '@/components/ui/Banner'
import { Button } from '@/components/ui/Button'
import { Screen } from '@/components/ui/Screen'
import { TextField } from '@/components/ui/TextField'
import { Colors, Radius } from '@/constants/theme'
import { toErrorMessage } from '@/helpers/apiError'
import { useAuth } from '@/hooks/useAuth'
import { getApiBaseUrl } from '@/lib/http'

import type { ReactElement } from 'react'

/** Layar masuk dengan nama pengguna dan kata sandi. */
const SignInScreen = (): ReactElement => {
  const router = useRouter()
  const { signIn } = useAuth()

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [serverUrl, setServerUrl] = useState<string>(() => getApiBaseUrl())

  // Segarkan alamat server saat kembali dari layar pengaturan server.
  useFocusEffect(
    useCallback((): void => {
      setServerUrl(getApiBaseUrl())
    }, []),
  )

  const handleSubmit = async (): Promise<void> => {
    if (submitting) return

    const trimmedUsername = username.trim()

    if (trimmedUsername.length === 0) {
      setError('Nama pengguna wajib diisi.')
      return
    }

    if (password.length === 0) {
      setError('Kata sandi wajib diisi.')
      return
    }

    setError(null)
    setSubmitting(true)

    try {
      await signIn({ username: trimmedUsername, password })
      router.replace('/')
    } catch (err: unknown) {
      setError(toErrorMessage(err, 'Tidak dapat terhubung ke server.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Screen contentStyle={styles.content}>
        <BrandHeader />

        <View style={styles.card}>
          <View style={styles.cardHead}>
            <AppText variant="heading">Masuk</AppText>
            <AppText variant="small">
              Gunakan akun Sentra yang sama dengan dashboard web.
            </AppText>
          </View>

          {serverUrl.length === 0 && (
            <Banner tone="warning">
              <View style={styles.bannerBody}>
                <AppText variant="smallStrong" color={Colors.warningText}>
                  Alamat server API belum diatur. Isi terlebih dahulu agar dapat masuk.
                </AppText>
                <Button
                  label="Atur alamat server"
                  icon="server-outline"
                  size="sm"
                  variant="ghost"
                  onPress={(): void => {
                    router.push('/server')
                  }}
                />
              </View>
            </Banner>
          )}

          <TextField
            label="Nama pengguna"
            value={username}
            onChangeText={(text: string): void => {
              setUsername(text)
              if (error !== null) setError(null)
            }}
            placeholder="Mis. admin123"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="username"
            textContentType="username"
            returnKeyType="next"
            editable={!submitting}
          />

          <TextField
            label="Kata sandi"
            value={password}
            onChangeText={(text: string): void => {
              setPassword(text)
              if (error !== null) setError(null)
            }}
            placeholder="Masukkan kata sandi"
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="done"
            editable={!submitting}
            onSubmitEditing={(): void => {
              void handleSubmit()
            }}
          />

          {error !== null && <Banner tone="error">{error}</Banner>}

          <Button
            label={submitting ? 'Memproses...' : 'Masuk'}
            icon="log-in-outline"
            onPress={(): void => {
              void handleSubmit()
            }}
            loading={submitting}
            block
          />

          <View style={styles.footer}>
            <AppText variant="small">Belum punya akun? </AppText>
            <Button
              label="Daftar di sini"
              variant="ghost"
              size="sm"
              onPress={(): void => {
                router.push('/sign-up')
              }}
            />
          </View>
        </View>

        <View style={styles.serverRow}>
          <Ionicons name="server-outline" size={14} color={Colors.muted} />
          <AppText variant="small" numberOfLines={1} style={styles.serverText}>
            {serverUrl.length > 0 ? serverUrl : 'Server belum diatur'}
          </AppText>
          <Button
            label={serverUrl.length > 0 ? 'Ubah server' : 'Atur server'}
            variant="ghost"
            size="sm"
            onPress={(): void => {
              router.push('/server')
            }}
          />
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
  bannerBody: {
    gap: 8,
    alignItems: 'flex-start',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 2,
  },
  serverRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingLeft: 4,
  },
  serverText: {
    flex: 1,
  },
})

export default SignInScreen
