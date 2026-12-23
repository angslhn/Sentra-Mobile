import { useEffect } from 'react'
import { DarkTheme, Stack, ThemeProvider } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'

import { Colors } from '@/constants/theme'
import { useAlerts } from '@/hooks/useAlerts'
import { useAuth } from '@/hooks/useAuth'
import { configureNotificationHandler } from '@/notifications/setup'
import { AlertProvider } from '@/providers/AlertProvider'
import { AuthProvider } from '@/providers/AuthProvider'

import type { ReactElement } from 'react'

configureNotificationHandler()

void SplashScreen.preventAutoHideAsync().catch((): void => undefined)

const SentraTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: Colors.accent,
    background: Colors.bg,
    card: Colors.panel,
    text: Colors.text,
    border: Colors.border,
    notification: Colors.danger,
  },
}

/**
 * Navigasi akar: menunggu sesi dan penyimpanan peringatan siap, lalu
 * menyembunyikan splash screen agar layar pertama tidak berkedip.
 */
const RootNavigator = (): ReactElement => {
  const { status } = useAuth()
  const { ready } = useAlerts()

  useEffect((): void => {
    if (status !== 'loading' && ready) {
      void SplashScreen.hideAsync().catch((): void => undefined)
    }
  }, [status, ready])

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.bg },
          animation: 'fade',
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="device/[deviceId]" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="+not-found" />
      </Stack>
    </>
  )
}

/**
 * Layout akar aplikasi Sentra. Memasang tema gelap, provider sesi, dan
 * provider peringatan kebakaran/gempa untuk seluruh layar.
 */
const RootLayout = (): ReactElement => (
  <ThemeProvider value={SentraTheme}>
    <AuthProvider>
      <AlertProvider>
        <RootNavigator />
      </AlertProvider>
    </AuthProvider>
  </ThemeProvider>
)

export default RootLayout
