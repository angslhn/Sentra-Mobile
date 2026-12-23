import { useState } from 'react'
import { Ionicons } from '@expo/vector-icons'
import { useRouter } from 'expo-router'
import { Linking, StyleSheet, View } from 'react-native'

import { AlertHistoryCard } from '@/components/AlertHistoryCard'
import { AppText } from '@/components/ui/AppText'
import { Badge } from '@/components/ui/Badge'
import { Banner } from '@/components/ui/Banner'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { EmptyState } from '@/components/ui/EmptyState'
import { IconButton } from '@/components/ui/IconButton'
import { PageHeader } from '@/components/ui/PageHeader'
import { Screen } from '@/components/ui/Screen'
import { SectionCard } from '@/components/ui/SectionCard'
import { SettingsRow } from '@/components/ui/SettingsRow'
import { Colors, Radius } from '@/constants/theme'
import { alertKindLabel } from '@/helpers/alerts'
import { toErrorMessage } from '@/helpers/apiError'
import { formatDateTime, formatRelativeTime } from '@/helpers/format'
import {
  notificationPermissionLabel,
  notificationPermissionTone,
} from '@/helpers/notifications'
import { useAlerts } from '@/hooks/useAlerts'

import type { ReactElement } from 'react'
import type { AlertKind, AlertRecord } from '@/helpers/alerts'

/**
 * Pusat peringatan: status izin notifikasi, peringatan aktif, uji notifikasi
 * kebakaran/gempa, dan riwayat peringatan yang tersimpan di perangkat.
 */
const AlertsScreen = (): ReactElement => {
  const router = useRouter()
  const {
    ready,
    settings,
    active,
    history,
    permission,
    backgroundActive,
    scanning,
    lastScanAt,
    scanError,
    requestPermission,
    scanNow,
    sendTest,
    clearHistory,
  } = useAlerts()

  const [requesting, setRequesting] = useState(false)
  const [testingKind, setTestingKind] = useState<AlertKind | null>(null)
  const [clearOpen, setClearOpen] = useState(false)
  const [clearing, setClearing] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const activeIds = new Set(active.map((record: AlertRecord): string => record.id))
  const pastHistory = history.filter((record: AlertRecord): boolean => !activeIds.has(record.id))
  const alarmsEnabled = settings.fireEnabled || settings.earthquakeEnabled

  const handleRequestPermission = async (): Promise<void> => {
    if (requesting) return

    setRequesting(true)
    setNotice(null)
    setActionError(null)

    try {
      const next = await requestPermission()

      if (next === 'granted') {
        setNotice(
          'Izin notifikasi diberikan. Peringatan kebakaran dan gempa akan tampil sebagai notifikasi.',
        )
      } else if (next === 'denied') {
        setActionError(
          'Izin notifikasi ditolak. Aktifkan lewat pengaturan sistem Android agar notifikasi dapat tampil.',
        )
      } else {
        setNotice('Izin notifikasi belum diberikan.')
      }
    } catch (err: unknown) {
      setActionError(toErrorMessage(err, 'Gagal meminta izin notifikasi.'))
    } finally {
      setRequesting(false)
    }
  }

  const handleTest = async (kind: AlertKind): Promise<void> => {
    if (testingKind !== null) return

    setTestingKind(kind)
    setNotice(null)
    setActionError(null)

    try {
      const result = await sendTest(kind)
      const label = alertKindLabel[kind].toLowerCase()

      if (result.notified) {
        setNotice(
          `Notifikasi uji ${label} dikirim. Periksa panel notifikasi perangkat untuk memastikan suara dan tampilannya.`,
        )
      } else if (result.permission !== 'granted') {
        setActionError(
          `Peringatan uji ${label} tersimpan di riwayat, tetapi izin notifikasi belum diberikan sehingga notifikasi tidak tampil.`,
        )
      } else {
        setActionError(
          `Peringatan uji ${label} tersimpan di riwayat, tetapi notifikasi gagal dijadwalkan.`,
        )
      }
    } catch (err: unknown) {
      setActionError(toErrorMessage(err, 'Gagal mengirim notifikasi uji.'))
    } finally {
      setTestingKind(null)
    }
  }

  const handleClearHistory = async (): Promise<void> => {
    if (clearing) return

    setClearing(true)
    setNotice(null)
    setActionError(null)

    try {
      await clearHistory()
      setNotice('Riwayat peringatan yang tidak aktif sudah dihapus.')
    } catch (err: unknown) {
      setActionError(toErrorMessage(err, 'Gagal menghapus riwayat peringatan.'))
    } finally {
      setClearOpen(false)
      setClearing(false)
    }
  }

  return (
    <Screen refreshing={scanning} onRefresh={(): void => void scanNow()}>
      <PageHeader
        eyebrow="Pusat Peringatan"
        title="Peringatan"
        description="Peringatan dini kebakaran dan gempa dari perangkat aktif. Saat aplikasi terbuka, perangkat diperiksa tiap 15 detik."
        right={
          <IconButton
            name="refresh-outline"
            accessibilityLabel="Periksa peringatan sekarang"
            loading={scanning}
            onPress={(): void => void scanNow()}
          />
        }
      />

      {!ready && <Banner tone="info">Menyiapkan penyimpanan peringatan di perangkat...</Banner>}

      <View style={styles.permissionCard}>
        <View style={styles.permissionHead}>
          <View
            style={[
              styles.permissionIcon,
              permission === 'granted' ? styles.permissionOk : styles.permissionWarn,
            ]}
          >
            <Ionicons
              name={permission === 'granted' ? 'notifications' : 'notifications-off-outline'}
              size={18}
              color={permission === 'granted' ? Colors.success : Colors.warning}
            />
          </View>
          <View style={styles.permissionText}>
            <AppText variant="bodyStrong">Izin notifikasi</AppText>
            <AppText variant="small">
              {permission === 'granted'
                ? 'Notifikasi darurat dapat tampil di panel notifikasi Android.'
                : 'Tanpa izin, peringatan hanya tercatat di riwayat dan tidak muncul sebagai notifikasi.'}
            </AppText>
          </View>
          <Badge tone={notificationPermissionTone(permission)}>
            {notificationPermissionLabel(permission)}
          </Badge>
        </View>

        {permission !== 'granted' && (
          <View style={styles.permissionActions}>
            <Button
              label={requesting ? 'Meminta izin...' : 'Izinkan notifikasi'}
              icon="notifications-outline"
              loading={requesting}
              onPress={(): void => void handleRequestPermission()}
              style={styles.flexButton}
            />
            {permission === 'denied' && (
              <Button
                label="Buka pengaturan"
                icon="settings-outline"
                variant="subtle"
                onPress={(): void => {
                  void Linking.openSettings().catch((): void => undefined)
                }}
                style={styles.flexButton}
              />
            )}
          </View>
        )}
      </View>

      {scanError !== null && <Banner tone="error">{scanError}</Banner>}
      {actionError !== null && <Banner tone="error">{actionError}</Banner>}
      {notice !== null && <Banner tone="success">{notice}</Banner>}

      <SectionCard
        title="Peringatan aktif"
        description="Kondisi darurat yang sedang berlangsung pada perangkat aktif."
        actions={
          <Badge tone={active.length > 0 ? 'danger' : 'success'}>
            {active.length > 0 ? `${active.length} aktif` : 'Aman'}
          </Badge>
        }
      >
        {active.length === 0 ? (
          <View style={styles.safeBox}>
            <Ionicons name="shield-checkmark-outline" size={24} color={Colors.success} />
            <View style={styles.safeText}>
              <AppText variant="bodyStrong" color={Colors.successText}>
                Tidak ada peringatan aktif
              </AppText>
              <AppText variant="small">
                Sensor api, suhu, dan status gempa perangkat saat ini dalam kondisi aman.
              </AppText>
            </View>
          </View>
        ) : (
          <View style={styles.list}>
            {active.map((record: AlertRecord): ReactElement => (
              <AlertHistoryCard key={record.id} record={record} active />
            ))}
          </View>
        )}

        <View style={styles.scanRow}>
          <View style={styles.scanText}>
            <AppText variant="small">
              {lastScanAt !== null
                ? `Terakhir diperiksa: ${formatDateTime(lastScanAt)}`
                : 'Belum ada pemeriksaan pada sesi ini.'}
            </AppText>
            <AppText variant="small" style={styles.tiny}>
              {lastScanAt !== null
                ? formatRelativeTime(lastScanAt)
                : 'Ketuk periksa untuk memindai perangkat sekarang.'}
            </AppText>
          </View>
          <Button
            label={scanning ? 'Memeriksa...' : 'Periksa sekarang'}
            icon="scan-outline"
            variant="subtle"
            size="sm"
            loading={scanning}
            onPress={(): void => void scanNow()}
          />
        </View>
      </SectionCard>

      <SectionCard
        title="Uji notifikasi"
        description="Pastikan notifikasi kebakaran dan gempa tampil serta bersuara di perangkat ini."
      >
        <View style={styles.testRow}>
          <Button
            label="Uji kebakaran"
            icon="flame-outline"
            variant="danger"
            loading={testingKind === 'fire'}
            disabled={testingKind !== null && testingKind !== 'fire'}
            onPress={(): void => void handleTest('fire')}
            style={styles.flexButton}
          />
          <Button
            label="Uji gempa"
            icon="pulse-outline"
            variant="subtle"
            loading={testingKind === 'earthquake'}
            disabled={testingKind !== null && testingKind !== 'earthquake'}
            onPress={(): void => void handleTest('earthquake')}
            style={styles.flexButton}
          />
        </View>
        <AppText variant="small" style={styles.hint}>
          Uji membuat peringatan simulasi di riwayat dan mengirim notifikasi lokal. Status perangkat
          asli tidak berubah.
        </AppText>
      </SectionCard>

      <SectionCard title="Pemantauan" description="Ringkasan preferensi notifikasi yang aktif saat ini.">
        <SettingsRow
          title="Peringatan kebakaran"
          description="status_api bernilai bahaya atau suhu mencapai 50 °C"
          right={
            <Badge tone={settings.fireEnabled ? 'success' : 'neutral'}>
              {settings.fireEnabled ? 'Aktif' : 'Nonaktif'}
            </Badge>
          }
        />
        <SettingsRow
          title="Peringatan gempa"
          description="status_gempa bernilai getar dalam 30 detik terakhir"
          right={
            <Badge tone={settings.earthquakeEnabled ? 'success' : 'neutral'}>
              {settings.earthquakeEnabled ? 'Aktif' : 'Nonaktif'}
            </Badge>
          }
        />
        <SettingsRow
          title="Pemindaian latar belakang"
          description="WorkManager Android, interval minimum 15 menit"
          right={
            <Badge tone={backgroundActive ? 'success' : 'neutral'}>
              {backgroundActive ? 'Aktif' : 'Nonaktif'}
            </Badge>
          }
        />
        <SettingsRow
          title="Suara notifikasi"
          description="Channel peringatan darurat berbunyi saat notifikasi muncul"
          right={
            <Badge tone={settings.soundEnabled ? 'success' : 'neutral'}>
              {settings.soundEnabled ? 'Aktif' : 'Nonaktif'}
            </Badge>
          }
          last
        />

        {!alarmsEnabled && (
          <AppText variant="small" color={Colors.warningText} style={styles.noticeText}>
            Kedua jenis peringatan sedang dinonaktifkan, jadi pemindaian tidak akan membuat
            notifikasi baru.
          </AppText>
        )}

        <Button
          label="Atur di Pengaturan"
          icon="options-outline"
          variant="ghost"
          onPress={(): void => {
            router.push('/settings')
          }}
          style={styles.settingsButton}
        />
      </SectionCard>

      <SectionCard
        title="Riwayat peringatan"
        description="Maksimal 60 peringatan terakhir tersimpan di perangkat ini."
        actions={
          <Button
            label="Hapus"
            icon="trash-outline"
            variant="danger"
            size="sm"
            disabled={pastHistory.length === 0}
            onPress={(): void => {
              setNotice(null)
              setActionError(null)
              setClearOpen(true)
            }}
          />
        }
      >
        {pastHistory.length === 0 ? (
          <EmptyState
            icon="time-outline"
            title="Belum ada riwayat"
            description={
              active.length > 0
                ? 'Peringatan yang sedang aktif akan berpindah ke riwayat setelah kondisi aman.'
                : 'Peringatan yang terdeteksi dari perangkat atau lewat uji notifikasi akan tercatat di sini.'
            }
          />
        ) : (
          <View style={styles.list}>
            {pastHistory.map((record: AlertRecord): ReactElement => (
              <AlertHistoryCard key={record.id} record={record} />
            ))}
          </View>
        )}
      </SectionCard>

      <ConfirmDialog
        visible={clearOpen}
        title="Hapus riwayat peringatan?"
        description="Riwayat peringatan yang tidak sedang aktif akan dihapus dari perangkat ini. Peringatan aktif tetap tersimpan sampai kondisi aman."
        confirmLabel="Hapus riwayat"
        destructive
        busy={clearing}
        onCancel={(): void => setClearOpen(false)}
        onConfirm={(): void => void handleClearHistory()}
      />
    </Screen>
  )
}

const styles = StyleSheet.create({
  permissionCard: {
    gap: 12,
    padding: 14,
    borderRadius: Radius.lg,
    backgroundColor: Colors.panel,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  permissionHead: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  permissionIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  permissionOk: {
    backgroundColor: Colors.successBg,
    borderColor: 'rgba(52, 211, 153, 0.32)',
  },
  permissionWarn: {
    backgroundColor: Colors.warningBg,
    borderColor: 'rgba(251, 191, 36, 0.32)',
  },
  permissionText: {
    flex: 1,
    gap: 2,
  },
  permissionActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  flexButton: {
    flexGrow: 1,
    flexBasis: 140,
  },
  list: {
    gap: 10,
  },
  safeBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 12,
    borderRadius: Radius.md,
    backgroundColor: Colors.successBg,
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.28)',
  },
  safeText: {
    flex: 1,
    gap: 2,
  },
  scanRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(30, 48, 80, 0.65)',
  },
  scanText: {
    flex: 1,
    gap: 2,
  },
  tiny: {
    fontSize: 11.5,
    color: Colors.mutedSoft,
  },
  testRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
  },
  hint: {
    marginTop: 10,
    lineHeight: 18,
  },
  noticeText: {
    marginTop: 8,
    lineHeight: 18,
  },
  settingsButton: {
    marginTop: 12,
  },
})

export default AlertsScreen
