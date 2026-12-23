import { Ionicons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { Pressable, StyleSheet, View } from 'react-native'

import { DeviceCard } from '@/components/DeviceCard'
import { SentraLogo } from '@/components/SentraLogo'
import { StatCard } from '@/components/StatCard'
import { AppText } from '@/components/ui/AppText'
import { Badge } from '@/components/ui/Badge'
import { Banner } from '@/components/ui/Banner'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { IconButton } from '@/components/ui/IconButton'
import { PageHeader } from '@/components/ui/PageHeader'
import { Screen } from '@/components/ui/Screen'
import { Spinner } from '@/components/ui/Spinner'
import { Colors, Radius } from '@/constants/theme'
import { formatDateTime } from '@/helpers/format'
import { useAlerts } from '@/hooks/useAlerts'
import { useAsyncData } from '@/hooks/useAsyncData'
import { useAuth } from '@/hooks/useAuth'
import * as DeviceService from '@/services/device'
import * as ZoneService from '@/services/zone'

import type { ReactElement } from 'react'
import type { ViewStyle } from 'react-native'
import type { Device, Zone } from '@/@types/api'

type DashboardData = {
  devices: Device[]
  zones: Zone[]
}

const loadDashboard = async (): Promise<DashboardData> => {
  const [devices, zones] = await Promise.all([DeviceService.list(), ZoneService.list()])

  return { devices, zones }
}

/** Layar beranda: ringkasan perangkat, peringatan aktif, dan daftar perangkat. */
const HomeScreen = (): ReactElement => {
  const router = useRouter()
  const { user } = useAuth()
  const { active, lastScanAt } = useAlerts()
  const { data, loading, error, reload } = useAsyncData<DashboardData>(loadDashboard, '', {
    intervalMs: 10_000,
  })

  const devices = data?.devices ?? []
  const zones = data?.zones ?? []
  const online = devices.filter((device: Device): boolean => device.online).length
  const inactive = devices.filter((device: Device): boolean => !device.is_active).length
  const refreshing = loading && data !== null
  const primaryAlert = active[0]

  return (
    <Screen refreshing={refreshing} onRefresh={reload}>
      <View style={styles.topRow}>
        <View style={styles.brand}>
          <SentraLogo size={30} />
          <AppText variant="bodyStrong" style={styles.brandName}>
            SENTRA
          </AppText>
        </View>
        <IconButton
          name={active.length > 0 ? 'notifications' : 'notifications-outline'}
          accessibilityLabel={
            active.length > 0
              ? `Buka pusat peringatan, ${active.length} peringatan aktif`
              : 'Buka pusat peringatan'
          }
          color={active.length > 0 ? Colors.dangerText : Colors.text}
          onPress={(): void => {
            router.push('/alerts')
          }}
        />
      </View>

      <PageHeader
        eyebrow="Ringkasan"
        title={`Halo, ${user?.username ?? 'Pengguna'}`}
        description="Pantau status perangkat dan terima peringatan dini kebakaran serta gempa. Data disegarkan otomatis setiap 10 detik saat aplikasi terbuka."
      />

      {primaryAlert !== undefined && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Buka pusat peringatan"
          onPress={(): void => {
            router.push('/alerts')
          }}
          style={({ pressed }): (ViewStyle | false)[] => [
            styles.alertPress,
            pressed && { opacity: 0.82 },
          ]}
        >
          <Banner tone={primaryAlert.kind === 'fire' ? 'error' : 'warning'}>
            <View style={styles.alertBanner}>
              <AppText
                variant="smallStrong"
                color={primaryAlert.kind === 'fire' ? Colors.dangerText : Colors.warningText}
              >
                {active.length} peringatan aktif — {primaryAlert.title}
              </AppText>
              <AppText variant="small" numberOfLines={2}>
                {primaryAlert.body}
              </AppText>
              <AppText variant="smallStrong" color={Colors.cyan}>
                Buka pusat peringatan →
              </AppText>
            </View>
          </Banner>
        </Pressable>
      )}

      {error !== null && <Banner tone="error">{error}</Banner>}

      {loading && data === null ? (
        <Spinner label="Memuat perangkat..." />
      ) : (
        <>
          <View style={styles.sectionBar}>
            <AppText variant="section">Ringkasan perangkat</AppText>
            <View style={styles.livePill}>
              <View style={styles.liveDot} />
              <AppText variant="small" color={Colors.cyan} style={styles.liveText}>
                Live • 10 dtk
              </AppText>
            </View>
          </View>

          <View style={styles.statsGrid}>
            <StatCard
              label="Total perangkat"
              value={devices.length}
              hint={`${inactive} nonaktif`}
              icon="hardware-chip-outline"
              tone="accent"
            />
            <StatCard
              label="Online"
              value={online}
              hint="Mengirim telemetri"
              icon="wifi-outline"
              tone="success"
            />
            <StatCard
              label="Offline"
              value={devices.length - online}
              hint="Belum terhubung"
              icon="cloud-offline-outline"
              tone="info"
            />
            <StatCard
              label="Zona"
              value={zones.length}
              hint="Ruangan dan area"
              icon="map-outline"
              tone="warning"
            />
          </View>

          {lastScanAt !== null && (
            <AppText variant="small" style={styles.scanInfo}>
              Pemeriksaan peringatan terakhir: {formatDateTime(lastScanAt)}
            </AppText>
          )}

          <View style={styles.sectionBar}>
            <View style={styles.sectionTitleRow}>
              <AppText variant="section">Perangkat</AppText>
              <Badge tone="info">{devices.length} unit</Badge>
            </View>
            <Button
              label="Segarkan"
              icon="refresh-outline"
              variant="subtle"
              size="sm"
              loading={refreshing}
              onPress={reload}
            />
          </View>

          {devices.length === 0 ? (
            <EmptyState
              icon="hardware-chip-outline"
              title="Belum ada perangkat"
              description="Daftarkan perangkat melalui pengaturan perangkat di dashboard web Sentra, lalu masukkan kredensialnya ke firmware. Perangkat yang aktif akan tampil di sini."
            />
          ) : (
            <View style={styles.deviceList}>
              {devices.map((device: Device): ReactElement => (
                <DeviceCard
                  key={device.device_id}
                  device={device}
                  onPress={(): void => {
                    router.push({
                      pathname: '/device/[deviceId]',
                      params: { deviceId: device.device_id },
                    })
                  }}
                />
              ))}
            </View>
          )}

          {devices.length > 0 && (
            <View style={styles.tipRow}>
              <Ionicons name="information-circle-outline" size={15} color={Colors.mutedSoft} />
              <AppText variant="small" style={styles.tipText}>
                Ketuk kartu perangkat untuk membuka kontrol aktuator, status sensor, dan riwayat
                perintah.
              </AppText>
            </View>
          )}
        </>
      )}
    </Screen>
  )
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 10,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandName: {
    fontSize: 15,
    letterSpacing: 2.6,
  },
  alertPress: {
    borderRadius: Radius.md,
  },
  alertBanner: {
    gap: 4,
  },
  sectionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 4,
    paddingHorizontal: 9,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(56, 189, 248, 0.10)',
    borderWidth: 1,
    borderColor: Colors.borderGlass,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: Colors.cyan,
  },
  liveText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  scanInfo: {
    marginTop: -2,
  },
  deviceList: {
    gap: 12,
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 7,
    paddingHorizontal: 2,
  },
  tipText: {
    flex: 1,
    lineHeight: 18,
  },
})

export default HomeScreen
