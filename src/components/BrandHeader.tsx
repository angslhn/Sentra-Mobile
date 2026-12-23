import { StyleSheet, View } from 'react-native'

import { Colors } from '@/constants/theme'

import { SentraLogo } from './SentraLogo'
import { AppText } from './ui/AppText'

import type { ReactElement } from 'react'

export type BrandHeaderProps = {
  subtitle?: string
  size?: number
}

/**
 * Identitas merek Sentra untuk halaman autentikasi dan splash.
 *
 * @param subtitle - kalimat pendek di bawah nama merek.
 * @param size - ukuran logo, default 76.
 */
export const BrandHeader = ({
  subtitle = 'Pemantauan perangkat IoT dan peringatan dini kebakaran serta gempa.',
  size = 76,
}: BrandHeaderProps): ReactElement => (
  <View style={styles.base}>
    <View style={styles.logoGlow}>
      <SentraLogo size={size} />
    </View>
    <View style={styles.text}>
      <AppText variant="display" style={styles.name}>
        SENTRA
      </AppText>
      <AppText variant="small" style={styles.subtitle}>
        {subtitle}
      </AppText>
    </View>
  </View>
)

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    gap: 14,
  },
  logoGlow: {
    padding: 14,
    borderRadius: 30,
    backgroundColor: 'rgba(16, 28, 49, 0.72)',
    borderWidth: 1,
    borderColor: Colors.borderGlass,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 24,
    elevation: 8,
  },
  text: {
    alignItems: 'center',
    gap: 6,
  },
  name: {
    fontSize: 32,
    letterSpacing: 4,
  },
  subtitle: {
    textAlign: 'center',
    maxWidth: 300,
    lineHeight: 19,
  },
})

export default BrandHeader
