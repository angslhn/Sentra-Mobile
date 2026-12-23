import { useMemo, useState } from 'react'
import { Ionicons } from '@expo/vector-icons'
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router'
import { StyleSheet, View } from 'react-native'

import { ChannelTile } from '@/components/ChannelTile'
import { CommandList } from '@/components/CommandList'
import { AppText } from '@/components/ui/AppText'
import { Badge } from '@/components/ui/Badge'
import { Banner } from '@/components/ui/Banner'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { EmptyState } from '@/components/ui/EmptyState'
import { IconButton } from '@/components/ui/IconButton'
import { Screen } from '@/components/ui/Screen'
import { SectionCard } from '@/components/ui/SectionCard'
import { Spinner } from '@/components/ui/Spinner'
import { Colors, Radius, Shadows } from '@/constants/theme'
import { detectDeviceAlerts } from '@/helpers/alerts'
import { toErrorMessage } from '@/helpers/apiError'
import { formatRelativeTime } from '@/helpers/format'
import { formatChannelName, formatChannelValueLabel } from '@/helpers/labels'
import { readChannelValue } from '@/helpers/telemetry'
import { useAsyncData } from '@/hooks/useAsyncData'
import { useAuth } from '@/hooks/useAuth'
import * as ChannelService from '@/services/channel'
import * as DeviceService from '@/services/device'

import type { ReactElement } from 'react'
import type {
  Channel,
  Command,
  Device,
  DeviceState,
  TelemetryPoint,
} from '@/@types/api'
import type { DetectedAlert } from '@/helpers/alerts'

type DeviceDetailData = {
  device: Device
  channels: Channel[]
  states: DeviceState[]
  telemetry: TelemetryPoint[]
  commands: Command[]
}

/**
 * Layar detail perangkat: status koneksi, peringatan perangkat, kontrol
 * channel (sensor, aktuator, event, status), dan daftar perintah terakhir.
 */
const DeviceDetailScreen = (): ReactElement => {
  const router = useRouter()
  const { status } = useAuth()
  const params = useLocalSearchParams<{ deviceId?: string | string[] }>()
  const deviceId = Array.isArray(params.deviceId)
    ? (params.deviceId[0] ?? '')
    : (params.deviceId ?? '')

  const [busyChannel, setBusyChannel] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [resetOpen, setResetOpen] = useState(false)
  const [resetting, setResetting] = useState(false)

  const authenticated = status === 'authenticated'

  const load = async (): Promise<DeviceDetailData | null> => {
    if (!authenticated || deviceId.length === 0) return null

    const [device, channels, states, telemetry, commands] = await Promise.all([
      DeviceService.get(deviceId),
      ChannelService.list(deviceId),
      DeviceService.states(deviceId),
      DeviceService.telemetry(deviceId, { limit: 120 }),
      DeviceService.commands(deviceId),
    ])

    return { device, channels, states, telemetry, commands }
  }

  const { data, loading, error, reload } = useAsyncData<DeviceDetailData | null>(
    load,
    `${status}:${deviceId}`,
    { intervalMs: authenticated ? 5_000 : undefined },
  )

  const deviceAlerts = useMemo<DetectedAlert[]>(() => {
    if (data === null || !data.device.is_active) return []

    return detectDeviceAlerts({
      device: data.device,
      channels: data.channels,
      states: data.states,
      telemetry: data.telemetry,
    })
  }, [data])

  const handleBack = (): void => {
    if (router.canGoBack()) {
      router.back()
      return
    }

    router.replace('/')
  }

  const handleToggle = async (channel: Channel, next: boolean): Promise<void> => {
    setBusyChannel(channel.channel)
    setActionError(null)
    setNotice(null)

    try {
      await DeviceService.createCommand(deviceId, {
        type: 'relay.set',
        params: { channel: channel.channel, value: next },
      })
      setNotice(
        `Perintah ${formatChannelName(channel.key)} ${next ? 'nyala' : 'mati'} dikirim. Menunggu konfirmasi perangkat.`,
      )
      reload()
    } catch (err: unknown) {
      setActionError(toErrorMessage(err, 'Gagal mengirim perintah.'))
    } finally {
      setBusyChannel(null)
    }
  }

  const handlePress = async (channel: Channel): Promise<void> => {
    setBusyChannel(channel.channel)
    setActionError(null)
    setNotice(null)

    try {
      await DeviceService.createCommand(deviceId, {
        type: 'button.press',
        params: { channel: channel.channel },
      })
      setNotice(
        `Perintah tekan ${formatChannelName(channel.key)} dikirim. Menunggu konfirmasi perangkat.`,
      )
      reload()
    } catch (err: unknown) {
      setActionError(toErrorMessage(err, 'Gagal mengirim perintah.'))
    } finally {
      setBusyChannel(null)
    }
  }

  const handleSetStatus = async (channel: Channel, value: string): Promise<void> => {
    setBusyChannel(channel.channel)
    setActionError(null)
    setNotice(null)

    try {
      await DeviceService.createCommand(deviceId, {
        type: 'status.set',
        params: { channel: channel.channel, value },
      })
      setNotice(
        `Perubahan status ${formatChannelName(channel.key)} ke ${formatChannelValueLabel(
          channel.key,
          value,
          channel.enum_labels,
        )} dikirim.`,
      )
      reload()
    } catch (err: unknown) {
      setActionError(toErrorMessage(err, 'Gagal mengirim perintah.'))
    } finally {
      setBusyChannel(null)
    }
  }

  const handleResetAlarm = async (): Promise<void> => {
    if (resetting) return

    setResetting(true)
    setActionError(null)
    setNotice(null)

    try {
      await DeviceService.createCommand(deviceId, { type: 'alarm.reset', params: {} })
      setNotice('Perintah reset alarm dikirim.')
      reload()
    } catch (err: unknown) {
      setActionError(toErrorMessage(err, 'Gagal mengirim perintah reset alarm.'))
    } finally {
      setResetOpen(false)
      setResetting(false)
    }
  }

  if (!authenticated) {
    if (status === 'loading') {
      return (
        <Screen scroll={false}>
          <Spinner label="Memuat sesi..." />
        </Screen>
      )
    }

    return <Redirect href="/sign-in" />
  }

  const topBar = (
    <View style={styles.topRow}>
      <IconButton name="arrow-back" accessibilityLabel="Kembali" onPress={handleBack} />
      <AppText variant="section" style={styles.topTitle} numberOfLines={1}>
        Detail perangkat
      </AppText>
      <IconButton
        name="refresh-outline"
        accessibilityLabel="Segarkan data perangkat"
        loading={loading}
        onPress={reload}
      />
    </View>
  )

  if (loading && data === null) {
    return (
      <Screen scroll={false}>
        {topBar}
        <Spinner label="Memuat perangkat..." />
      </Screen>
    )
  }

  if (data === null) {
    return (
      <Screen contentStyle={styles.content}>
        {topBar}
        <Banner tone="error">{error ?? 'Perangkat tidak ditemukan.'}</Banner>
        <Button
          label="Kembali ke beranda"
          icon="home-outline"
          variant="subtle"
          onPress={(): void => {
            router.replace('/')
          }}
          block
        />
      </Screen>
    )
  }

  const { device, channels, states, telemetry, commands } = data
  const stateByChannel = new Map(
    states.map((state: DeviceState): [string, DeviceState] => [state.channel, state]),
  )
  const latestChannels = telemetry[0]?.channels ?? {}
  const pendingCommands = commands.filter((command: Command): boolean => command.status === 'pending').length
  const controlsDisabled = !device.is_active

  return (
    <Screen refreshing={loading} onRefresh={reload}>
      {topBar}

      <View style={styles.hero}>
        <View style={styles.heroHead}>
          <View style={styles.heroTitleWrap}>
            <AppText variant="eyebrow">Perangkat</AppText>
            <AppText variant="title" style={styles.heroTitle}>
              {device.name}
            </AppText>
          </View>
          <View style={styles.heroBadges}>
            <Badge tone={device.online ? 'success' : 'neutral'}>
              {device.online ? 'Online' : 'Offline'}
            </Badge>
            {!device.is_active && <Badge tone="warning">Nonaktif</Badge>}
          </View>
        </View>

        <View style={styles.metaList}>
          <View style={styles.metaRow}>
            <Ionicons name="location-outline" size={15} color={Colors.muted} />
            <AppText variant="small" style={styles.metaText} numberOfLines={1}>
              {device.zone_name ?? 'Tanpa zona'}
            </AppText>
          </View>
          <View style={styles.metaRow}>
            <Ionicons name="time-outline" size={15} color={Colors.muted} />
            <AppText variant="small" style={styles.metaText}>
              Terakhir terlihat {formatRelativeTime(device.last_seen_at)}
            </AppText>
          </View>
          <View style={styles.metaRow}>
            <Ionicons name="hardware-chip-outline" size={15} color={Colors.muted} />
            <AppText variant="small" style={styles.metaText} numberOfLines={1}>
              ID {device.device_id} • Paket #{device.last_seq}
            </AppText>
          </View>
        </View>

        <Button
          label="Reset alarm"
          icon="warning-outline"
          variant="danger"
          size="sm"
          disabled={controlsDisabled || resetting}
          onPress={(): void => {
            setNotice(null)
            setActionError(null)
            setResetOpen(true)
          }}
        />
      </View>

      {!device.is_active && (
        <Banner tone="info">
          Perangkat sedang nonaktif. Kontrol dinonaktifkan sampai Anda mengaktifkannya kembali melalui
          pengaturan perangkat di dashboard web.
        </Banner>
      )}

      {deviceAlerts.map(
        (alert: DetectedAlert): ReactElement => (
          <Banner
            key={alert.key}
            tone={alert.kind === 'fire' ? 'error' : 'warning'}
            icon={alert.kind === 'fire' ? 'flame' : 'pulse'}
          >
            <View style={styles.alertBody}>
              <AppText
                variant="smallStrong"
                color={alert.kind === 'fire' ? Colors.dangerText : Colors.warningText}
              >
                {alert.title}
              </AppText>
              <AppText variant="small">{alert.body}</AppText>
            </View>
          </Banner>
        ),
      )}

      {error !== null && <Banner tone="error">{error}</Banner>}
      {actionError !== null && <Banner tone="error">{actionError}</Banner>}
      {notice !== null && <Banner tone="success">{notice}</Banner>}

      <SectionCard
        title="Channel"
        description="Nilai terakhir dan kontrol yang tersedia untuk perangkat ini. Data disegarkan tiap 5 detik."
        actions={<Badge tone="info">{channels.length} channel</Badge>}
      >
        {channels.length === 0 ? (
          <EmptyState
            icon="options-outline"
            title="Belum ada channel"
            description="Tambahkan channel melalui pengaturan perangkat di dashboard web agar data telemetri dapat dipetakan dan ditampilkan."
          />
        ) : (
          <View>
            {channels.map(
              (channel: Channel): ReactElement => (
                <ChannelTile
                  key={channel.channel}
                  channel={channel}
                  state={stateByChannel.get(channel.channel)}
                  value={readChannelValue(latestChannels[channel.channel])}
                  history={telemetry}
                  busy={busyChannel === channel.channel}
                  disabled={controlsDisabled}
                  onToggle={(target: Channel, next: boolean): void => void handleToggle(target, next)}
                  onPress={(target: Channel): void => void handlePress(target)}
                  onSetStatus={(target: Channel, value: string): void =>
                    void handleSetStatus(target, value)
                  }
                />
              ),
            )}
          </View>
        )}
      </SectionCard>

      <SectionCard
        title="Perintah terakhir"
        description={`${pendingCommands} perintah menunggu konfirmasi perangkat.`}
        actions={<Badge tone={pendingCommands > 0 ? 'warning' : 'neutral'}>{commands.length} total</Badge>}
      >
        <CommandList commands={commands} limit={10} />
      </SectionCard>

      <ConfirmDialog
        visible={resetOpen}
        title="Reset alarm perangkat?"
        description="Perangkat akan mematikan alarm dan mengembalikan aktuator ke kondisi aman: alarm api/suhu, mode manual pompa/pakan, dan status pakan pada ESP32-S3; palang serta status getaran pada ESP32-DevKit V1."
        confirmLabel="Reset alarm"
        destructive
        busy={resetting}
        onCancel={(): void => setResetOpen(false)}
        onConfirm={(): void => void handleResetAlarm()}
      />
    </Screen>
  )
}

const styles = StyleSheet.create({
  content: {
    gap: 16,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  topTitle: {
    flex: 1,
  },
  hero: {
    gap: 12,
    padding: 16,
    borderRadius: Radius.lg,
    backgroundColor: Colors.panel,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.card,
  },
  heroHead: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  heroTitleWrap: {
    flex: 1,
    gap: 3,
  },
  heroTitle: {
    fontSize: 23,
  },
  heroBadges: {
    alignItems: 'flex-end',
    gap: 5,
  },
  metaList: {
    gap: 7,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  metaText: {
    flex: 1,
  },
  alertBody: {
    gap: 3,
  },
})

export default DeviceDetailScreen
