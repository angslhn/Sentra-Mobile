import { StyleSheet, View } from 'react-native'
import { useRouter } from 'expo-router'

import { ServerSettingsForm } from '@/components/ServerSettingsForm'
import { AppText } from '@/components/ui/AppText'
import { IconButton } from '@/components/ui/IconButton'
import { PageHeader } from '@/components/ui/PageHeader'
import { Screen } from '@/components/ui/Screen'
import { SectionCard } from '@/components/ui/SectionCard'
import { Colors } from '@/constants/theme'
import { useAuth } from '@/hooks/useAuth'

import type { ReactElement } from 'react'

/**
 * Layar pengaturan alamat server API. Dapat dibuka dari halaman masuk
 * maupun dari tab Pengaturan saat sudah login.
 */
const ServerScreen = (): ReactElement => {
  const router = useRouter()
  const { status } = useAuth()

  const handleBack = (): void => {
    if (router.canGoBack()) {
      router.back()
      return
    }

    router.replace(status === 'authenticated' ? '/settings' : '/sign-in')
  }

  return (
    <Screen contentStyle={styles.content}>
      <View style={styles.topRow}>
        <IconButton name="arrow-back" accessibilityLabel="Kembali" onPress={handleBack} />
        <AppText variant="section">Server API</AppText>
      </View>

      <PageHeader
        eyebrow="Koneksi"
        title="Alamat server"
        description="Tentukan alamat backend Sentra yang dipakai aplikasi ini. Pengaturan tersimpan di perangkat dan tidak mengubah akun Anda."
      />

      <SectionCard
        title="Server API"
        description="Bila hanya mengisi origin (tanpa path), akhiran /api ditambahkan otomatis."
      >
        <ServerSettingsForm />
      </SectionCard>

      <SectionCard title="Panduan singkat" description="Contoh alamat yang umum dipakai saat demo.">
        <View style={styles.tips}>
          <AppText variant="small">
            • Server lokal satu jaringan: http://192.168.1.10:3000/api
          </AppText>
          <AppText variant="small">
            • Server publik/HTTPS: https://alamat-server-anda/api
          </AppText>
          <AppText variant="small">
            • Setelah menyimpan, kembali dan coba masuk. Bila server berganti saat sudah login,
            sesi lama dapat berakhir otomatis.
          </AppText>
        </View>
      </SectionCard>
    </Screen>
  )
}

const styles = StyleSheet.create({
  content: {
    gap: 18,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  tips: {
    gap: 8,
    paddingTop: 2,
    borderTopWidth: 1,
    borderTopColor: 'rgba(30, 48, 80, 0.65)',
  },
})

export default ServerScreen
