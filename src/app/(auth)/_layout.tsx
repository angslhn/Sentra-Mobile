import { Redirect, Stack } from 'expo-router'

import { Spinner } from '@/components/ui/Spinner'
import { Screen } from '@/components/ui/Screen'
import { Colors } from '@/constants/theme'
import { useAuth } from '@/hooks/useAuth'

import type { ReactElement } from 'react'

/**
 * Layout rute autentikasi. Pengguna yang sudah masuk langsung dialihkan ke
 * beranda agar layar masuk/daftar tidak bisa dibuka dua kali.
 */
const AuthLayout = (): ReactElement => {
  const { status } = useAuth()

  if (status === 'loading') {
    return (
      <Screen scroll={false}>
        <Spinner label="Memuat sesi..." />
      </Screen>
    )
  }

  if (status === 'authenticated') return <Redirect href="/" />

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'fade_from_bottom',
        contentStyle: { backgroundColor: Colors.bg },
      }}
    />
  )
}

export default AuthLayout
