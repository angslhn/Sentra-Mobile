import { useState } from 'react'
import Constants from 'expo-constants'
import { Linking, StyleSheet, View } from 'react-native'

import { ServerSettingsForm } from '@/components/ServerSettingsForm'
import { SentraLogo } from '@/components/SentraLogo'
import { AppText } from '@/components/ui/AppText'
import { Badge } from '@/components/ui/Badge'
import { Banner } from '@/components/ui/Banner'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { PageHeader } from '@/components/ui/PageHeader'
import { Screen } from '@/components/ui/Screen'
import { SectionCard } from '@/components/ui/SectionCard'
import { SettingsRow } from '@/components/ui/SettingsRow'
import { ToggleSwitch } from '@/components/ui/ToggleSwitch'
import { Colors, Radius } from '@/constants/theme'
import { toErrorMessage } from '@/helpers/apiError'
import { formatDateTime, formatRelativeTime } from '@/helpers/format'
import {
  notificationPermissionLabel,
  notificationPermissionTone,
} from '@/helpers/notifications'
import { useAlerts } from '@/hooks/useAlerts'
import { useAuth } from '@/hooks/useAuth'

import type { ReactElement } from 'react'
import type { AlertSettings } from '@/lib/alertStore'

const appVersion = Constants.expoConfig?.version ?? '1.0.0'

/**
 * Tab pengaturan: profil pengguna, preferensi notifikasi kebakaran/gempa,
 * status izin & pemindaian, alamat server API, info aplikasi, dan keluar.
 */
const SettingsScreen = (): ReactElement => {
  const { user, signOut } = useAuth()
  const {
    ready,
    settings,
    permission,
    backgroundActive,
    scanning,
    lastScanAt,
    scanError,
    updateSettings,
    requestPermission,
    scanNow,
  } = useAlerts()

  const [requesting, setRequesting] = useState(false)
  const [signOutOpen, setSignOutOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const username = user?.username ?? 'Pengguna'
  const initial = username.trim().charAt(0).toUpperCase() || 'S'
  const alarmsEnabled = settings.fireEnabled || settings.earthquakeEnabled

  const handleToggle = async (patch: Partial<AlertSettings>): Promise<void> => {
    setNotice(null)
    setActionError(null)

    try {
      await updateSettings(patch)
    } catch (err: unknown) {
      setActionError(toErrorMessage(err, 'Gagal menyimpan pengaturan notifikasi.'))
    }
  }

  const handleRequestPermission = async (): Promise<void> => {
    if (requesting) return

    setRequesting(true)
    setNotice(null)
    setActionError(null)

    try {
      const next = await requestPermission()

      if (next === 'granted') {
        setNotice('Izin notifikasi diberikan. Peringatan kebakaran dan gempa siap dikirim sebagai notifikasi.')
      } else if (next === 'denied') {
        setActionError(
          'Izin notifikasi ditolak. Buka pengaturan sistem Android lalu aktifkan izin notifikasi untuk Sentra.',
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

  const handleSignOut = async (): Promise<void> => {
    if (signingOut) return

    setSigningOut(true)
    setActionError(null)

    try {
      await signOut()
    } catch (err: unknown) {
      setActionError(toErrorMessage(err, 'Gagal keluar dari akun.'))
      setSignOutOpen(false)
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <Screen refreshing={scanning} onRefresh={(): void => void scanNow()}>
      <PageHeader
        eyebrow="Akun & Aplikasi"
        title="Pengaturan"
        description="Kelola akun, notifikasi peringatan, koneksi server, dan sesi aplikasi Sentra di perangkat ini."
      />

      {!ready && <Banner tone="info">Menyiapkan penyimpanan pengaturan di perangkat...</Banner>}
      {actionError !== null && <Banner tone="error">{actionError}</Banner>}
      {notice !== null && <Banner tone="success">{notice}</Banner>}
      {scanError !== null && <Banner tone="error">{scanError}</Banner>}

      <SectionCard
        title="Profil"
        description="Akun yang sedang masuk di perangkat ini."
        actions={<Badge tone="success">Masuk</Badge>}
      >
        <View style={styles.profileRow}>
          <View style={styles.avatar}>
            <AppText variant="title" color={Colors.onAccent}>
              {initial}
            </AppText>
          </View>
          <View style={styles.profileText}>
            <AppText variant="heading" numberOfLines={1}>
              {username}
            </AppText>
            <AppText variant="small">ID Dashboard: {user?.id_dashboard ?? '-'}</AppText>
          </View>
        </View>

        <View style={styles.infoList}>
          <View style={styles.infoRow}>
            <AppText variant="small">ID pengguna</AppText>
            <AppText variant="mono" style={styles.infoValue} numberOfLines={1}>
              {user?.id ?? '-'}
            </AppText>
          </View>
          <View style={styles.infoRow}>
            <AppText variant="small">Terakhir masuk</AppText>
            <AppText variant="smallStrong" style={styles.infoValue}>
              {formatDateTime(user?.last_login_at ?? null)}
            </AppText>
          </View>
          <View style={styles.infoRow}>
            <AppText variant="small">Akun dibuat</AppText>
            <AppText variant="smallStrong" style={styles.infoValue}>
              {formatDateTime(user?.created_at ?? null)}
            </AppText>
          </View>
        </View>
      </SectionCard>

      <SectionCard
        title="Notifikasi peringatan"
        description="Pilih peringatan yang ingin dikirim sebagai notifikasi lokal di perangkat ini."
      >
        <SettingsRow
          title="Peringatan kebakaran"
          description="Notifikasi saat status_api bernilai bahaya atau suhu sensor mencapai 50 °C."
          right={
            <ToggleSwitch
              value={settings.fireEnabled}
              onValueChange={(next: boolean): void => void handleToggle({ fireEnabled: next })}
              disabled={!ready}
              accessibilityLabel="Aktifkan notifikasi kebakaran"
            />
          }
        />
        <SettingsRow
          title="Peringatan gempa"
          description="Notifikasi saat status_gempa bernilai getar dalam 30 detik terakhir."
          right={
            <ToggleSwitch
              value={settings.earthquakeEnabled}
              onValueChange={(next: boolean): void => void handleToggle({ earthquakeEnabled: next })}
              disabled={!ready}
              accessibilityLabel="Aktifkan notifikasi gempa"
            />
          }
        />
        <SettingsRow
          title="Pemindaian latar belakang"
          description="WorkManager Android memeriksa perangkat saat aplikasi tidak dibuka. Interval minimum 15 menit dan dapat tertunda oleh kebijakan baterai."
          right={
            <ToggleSwitch
              value={settings.backgroundEnabled}
              onValueChange={(next: boolean): void => void handleToggle({ backgroundEnabled: next })}
              disabled={!ready}
              accessibilityLabel="Aktifkan pemindaian latar belakang"
            />
          }
        />
        <SettingsRow
          title="Suara notifikasi"
          description="Nyalakan suara untuk channel peringatan darurat. Bila dimatikan, notifikasi tetap muncul tanpa suara."
          right={
            <ToggleSwitch
              value={settings.soundEnabled}
              onValueChange={(next: boolean): void => void handleToggle({ soundEnabled: next })}
              disabled={!ready}
              accessibilityLabel="Aktifkan suara notifikasi"
            />
          }
          last
        />

        {!alarmsEnabled && (
          <Banner tone="warning" style={styles.inlineBanner}>
            Peringatan kebakaran dan gempa sedang dinonaktifkan, jadi pemindaian tidak akan membuat
            notifikasi baru. Peringatan tetap tercatat di riwayat.
          </Banner>
        )}
        {alarmsEnabled && settings.backgroundEnabled && !backgroundActive && (
          <Banner tone="warning" style={styles.inlineBanner}>
            Tugas latar belakang belum aktif. Pastikan baterai tidak membatasi aplikasi, atau buka
            aplikasi sekali agar sistem mendaftarkan tugas.
          </Banner>
        )}
      </SectionCard>

      <SectionCard
        title="Status pemantauan"
        description="Izin sistem dan jadwal pemeriksaan peringatan di perangkat ini."
      >
        <SettingsRow
          title="Izin notifikasi"
          description="Dibutuhkan agar peringatan muncul di panel notifikasi Android."
          right={
            <Badge tone={notificationPermissionTone(permission)}>
              {notificationPermissionLabel(permission)}
            </Badge>
          }
        />
        <SettingsRow
          title="Pemindaian latar belakang"
          description="Didaftarkan lewat WorkManager saat Anda masuk dan fitur aktif."
          right={
            <Badge tone={backgroundActive ? 'success' : 'neutral'}>
              {backgroundActive ? 'Aktif' : 'Tidak aktif'}
            </Badge>
          }
        />
        <SettingsRow
          title="Pemeriksaan terakhir"
          description={
            lastScanAt !== null
              ? `${formatDateTime(lastScanAt)} (${formatRelativeTime(lastScanAt)})`
              : 'Belum ada pemeriksaan pada sesi ini.'
          }
          right={
            <Badge tone={settings.fireEnabled || settings.earthquakeEnabled ? 'info' : 'neutral'}>
              {scanning ? 'Memindai...' : '15 dtk'}
            </Badge>
          }
          last
        />

        <View style={styles.actions}>
          {permission === 'granted' ? (
            <Button
              label="Izin sudah diberikan"
              icon="checkmark-circle-outline"
              variant="success"
              disabled
              style={styles.actionButton}
            />
          ) : (
            <Button
              label={requesting ? 'Meminta izin...' : 'Izinkan notifikasi'}
              icon="notifications-outline"
              loading={requesting}
              onPress={(): void => void handleRequestPermission()}
              style={styles.actionButton}
            />
          )}
          <Button
            label={scanning ? 'Memeriksa...' : 'Periksa sekarang'}
            icon="scan-outline"
            variant="subtle"
            loading={scanning}
            onPress={(): void => void scanNow()}
            style={styles.actionButton}
          />
          {permission === 'denied' && (
            <Button
              label="Buka pengaturan sistem"
              icon="settings-outline"
              variant="ghost"
              onPress={(): void => {
                void Linking.openSettings().catch((): void => undefined)
              }}
              style={styles.actionButton}
            />
          )}
        </View>

        <Banner tone="info" style={styles.inlineBanner}>
          Notifikasi lokal berjalan di Expo Go Android. Notifikasi remote (push dari server saat
          aplikasi tertutup penuh) membutuhkan development build dan endpoint pendaftaran token di
          backend. Pemindaian latar belakang memakai interval minimum 15 menit, tidak tepat waktu.
        </Banner>
      </SectionCard>

      <SectionCard
        title="Server API"
        description="Alamat backend Sentra yang dipakai saat ini. Mengganti server ketika sudah masuk dapat mengakhiri sesi Anda."
      >
        <ServerSettingsForm />
      </SectionCard>

      <SectionCard title="Tentang aplikasi" description="Sentra Mobile untuk pemantauan perangkat IoT dan peringatan dini.">
        <View style={styles.aboutRow}>
          <View style={styles.aboutLogo}>
            <SentraLogo size={38} />
          </View>
          <View style={styles.aboutText}>
            <AppText variant="bodyStrong">Sentra Mobile</AppText>
            <AppText variant="small">Versi {appVersion}</AppText>
            <AppText variant="small" style={styles.aboutDesc}>
              Aplikasi Android untuk memantau perangkat, mengendalikan aktuator, serta menerima
              peringatan kebakaran dan gempa. Dibangun dengan React Native, Expo, dan TypeScript.
            </AppText>
          </View>
        </View>
      </SectionCard>

      <SectionCard
        title="Sesi"
        description="Keluar akan menghapus token dari penyimpanan aman perangkat dan menghentikan pemindaian latar belakang sampai Anda masuk kembali."
      >
        <Button
          label="Keluar dari akun"
          icon="log-out-outline"
          variant="danger"
          onPress={(): void => {
            setNotice(null)
            setActionError(null)
            setSignOutOpen(true)
          }}
          block
        />
      </SectionCard>

      <ConfirmDialog
        visible={signOutOpen}
        title="Keluar dari akun?"
        description="Token sesi akan dihapus dari perangkat ini. Peringatan kebakaran dan gempa tidak akan diperiksa sampai Anda masuk kembali."
        confirmLabel="Keluar"
        destructive
        busy={signingOut}
        onCancel={(): void => setSignOutOpen(false)}
        onConfirm={(): void => void handleSignOut()}
      />
    </Screen>
  )
}

const styles = StyleSheet.create({
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.accent,
  },
  profileText: {
    flex: 1,
    gap: 2,
  },
  infoList: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(30, 48, 80, 0.65)',
    gap: 7,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  infoValue: {
    flexShrink: 1,
    textAlign: 'right',
    fontSize: 12,
  },
  inlineBanner: {
    marginTop: 10,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  actionButton: {
    flexGrow: 1,
    flexBasis: 140,
  },
  aboutRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  aboutLogo: {
    width: 56,
    height: 56,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(56, 189, 248, 0.10)',
    borderWidth: 1,
    borderColor: Colors.borderGlass,
  },
  aboutText: {
    flex: 1,
    gap: 2,
  },
  aboutDesc: {
    marginTop: 4,
    lineHeight: 18,
  },
})

export default SettingsScreen
