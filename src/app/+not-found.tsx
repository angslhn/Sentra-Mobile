import { useRouter } from 'expo-router'
import { StyleSheet, View } from 'react-native'

import { SentraLogo } from '@/components/SentraLogo'
import { AppText } from '@/components/ui/AppText'
import { Button } from '@/components/ui/Button'
import { Screen } from '@/components/ui/Screen'
import { Colors } from '@/constants/theme'

import type { ReactElement } from 'react'

/** Layar cadangan untuk tautan dalam yang tidak dikenali aplikasi. */
const NotFoundScreen = (): ReactElement => {
  const router = useRouter()

  return (
    <Screen contentStyle={styles.content}>
      <View style={styles.logoBox}>
        <SentraLogo size={64} />
      </View>
      <AppText variant="eyebrow">404</AppText>
      <AppText variant="title" style={styles.center}>
        Halaman tidak ditemukan
      </AppText>
      <AppText variant="small" style={[styles.center, styles.description]}>
        Tautan yang Anda buka tidak tersedia di aplikasi Sentra. Kembali ke beranda untuk melanjutkan
        pemantauan perangkat.
      </AppText>
      <Button
        label="Kembali ke beranda"
        icon="home-outline"
        onPress={(): void => {
          router.replace('/')
        }}
        style={styles.button}
      />
    </Screen>
  )
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    paddingBottom: 40,
  },
  logoBox: {
    padding: 14,
    borderRadius: 28,
    backgroundColor: Colors.panel,
    borderWidth: 1,
    borderColor: Colors.borderGlass,
    marginBottom: 8,
  },
  center: {
    textAlign: 'center',
  },
  description: {
    maxWidth: 300,
    lineHeight: 19,
  },
  button: {
    marginTop: 10,
    minWidth: 220,
  },
})

export default NotFoundScreen
