import { formatNumber } from '@/helpers/format'
import { formatChannelName, formatChannelValueLabel } from '@/helpers/labels'
import { readChannelValue } from '@/helpers/telemetry'

import type { Channel, Device, DeviceState, TelemetryPoint } from '@/@types/api'

export type AlertKind = 'fire' | 'earthquake'

export type AlertRecord = {
  id: string
  key: string
  kind: AlertKind
  title: string
  body: string
  deviceId: string
  deviceName: string
  channel: string | null
  channelKey: string | null
  value: string | null
  detectedAt: string
  source: 'device' | 'test'
}

export type DetectedAlert = Omit<AlertRecord, 'id' | 'detectedAt' | 'source'>

export type AlertInput = {
  device: Device
  channels: Channel[]
  states: DeviceState[]
  telemetry: TelemetryPoint[]
}

const FIRE_KEYS = new Set([
  'status_api',
  'status_kebakaran',
  'deteksi_api',
  'sensor_api',
  'alarm_kebakaran',
  'flame',
  'fire',
  'smoke',
  'asap',
])

const QUAKE_KEYS = new Set([
  'status_gempa',
  'getaran_gempa',
  'sensor_gempa',
  'alarm_gempa',
  'gempa',
  'getaran',
  'vibration',
  'earthquake',
])

const FIRE_ACTIVE_VALUES = new Set([
  'bahaya',
  'kebakaran',
  'fire',
  'terdeteksi',
  'aktif',
  'menyala',
  'on',
  'true',
  '1',
])

const QUAKE_ACTIVE_VALUES = new Set([
  'getar',
  'gempa',
  'bahaya',
  'terdeteksi',
  'aktif',
  'true',
  '1',
])

const TEMP_ALARM_C = 50
const TEMP_ALARM_MAX_AGE_MS = 60_000
const QUAKE_MAX_AGE_MS = 35_000

const normalizeKey = (key: string): string => key.trim().toLowerCase()

/** Menilai apakah waktu catatan masih cukup baru dibanding waktu acuan. */
const isFreshRecord = (recordedAt: string | null, nowMs: number, maxAgeMs: number): boolean => {
  if (recordedAt === null) return false

  const recordedMs = new Date(recordedAt).getTime()

  if (Number.isNaN(recordedMs)) return false

  return nowMs - recordedMs <= maxAgeMs
}

const isFireChannelKey = (key: string): boolean =>
  FIRE_KEYS.has(key) || /(^|_)(api|kebakaran|fire|asap|smoke)(_|$)/.test(key)

const isQuakeChannelKey = (key: string): boolean =>
  QUAKE_KEYS.has(key) || /(^|_)(gempa|getaran|vibration|earthquake)(_|$)/.test(key)

const normalizeStatus = (value: unknown): string => {
  if (typeof value === 'string') return value.trim().toLowerCase()
  if (typeof value === 'number') return String(value)
  if (typeof value === 'boolean') return value ? 'true' : 'false'

  return ''
}

const isFireActive = (value: unknown): boolean => {
  if (value === true || value === 1) return true

  return FIRE_ACTIVE_VALUES.has(normalizeStatus(value))
}

const isQuakeActive = (value: unknown): boolean => {
  if (value === true || value === 1) return true

  return QUAKE_ACTIVE_VALUES.has(normalizeStatus(value))
}

const sortTelemetryNewestFirst = (telemetry: TelemetryPoint[]): TelemetryPoint[] =>
  [...telemetry].sort((a: TelemetryPoint, b: TelemetryPoint): number => {
    const timeA = new Date(a.recorded_at).getTime()
    const timeB = new Date(b.recorded_at).getTime()

    if (Number.isNaN(timeA) || Number.isNaN(timeB)) return 0

    return timeB - timeA
  })

/**
 * Mencari nilai terbaru sebuah channel dari state atau riwayat telemetri.
 *
 * @param channelName - nama channel, mis. `V5`.
 * @param state - state terakhir channel bila ada.
 * @param telemetry - riwayat telemetri terbaru lebih dulu.
 * @returns nilai efektif dan waktu catatannya.
 */
const resolveChannelValue = (
  channelName: string,
  state: DeviceState | undefined,
  telemetry: TelemetryPoint[],
): { value: unknown; recordedAt: string | null } => {
  if (state !== undefined && state.reported_value !== undefined && state.reported_value !== null) {
    return { value: state.reported_value, recordedAt: state.reported_at ?? state.updated_at }
  }

  for (const point of telemetry) {
    const raw = point.channels?.[channelName] ?? point.value
    const value = readChannelValue(raw)
    const matchesChannel =
      point.channels?.[channelName] !== undefined || point.channel === undefined || point.channel === channelName

    if (value !== undefined && matchesChannel) {
      return { value, recordedAt: point.recorded_at }
    }
  }

  return { value: undefined, recordedAt: null }
}

/**
 * Mendeteksi peringatan kebakaran dan gempa dari state/telemetri satu perangkat.
 * Hasilnya maksimal satu peringatan per jenis per perangkat agar notifikasi tidak
 * berulang saat kondisi darurat yang sama masih aktif.
 *
 * @param input - data perangkat, metadata channel, state, dan telemetri terbaru.
 * @param nowMs - waktu acuan epoch milidetik (untuk pengujian).
 * @returns daftar peringatan yang sedang aktif pada perangkat tersebut.
 */
export const detectDeviceAlerts = (
  input: AlertInput,
  nowMs: number = Date.now(),
): DetectedAlert[] => {
  const { device, channels, states, telemetry } = input
  const sortedTelemetry = sortTelemetryNewestFirst(telemetry)
  const stateByChannel = new Map(
    states.map((state: DeviceState): [string, DeviceState] => [state.channel, state]),
  )
  const sortedChannels = [...channels].sort((a: Channel, b: Channel): number => {
    const numA = Number.parseInt(a.channel.replace(/\D/g, ''), 10)
    const numB = Number.parseInt(b.channel.replace(/\D/g, ''), 10)

    if (Number.isNaN(numA) || Number.isNaN(numB)) return a.channel.localeCompare(b.channel)

    return numA - numB
  })

  let fireAlert: DetectedAlert | null = null
  let quakeAlert: DetectedAlert | null = null

  // Bila perangkat punya channel status_gempa, channel status itu sumber
  // kebenaran (API memakai nilai getar + reported_at <= 30 detik). Event
  // getaran hanya dipakai pada perangkat yang tidak punya status_gempa.
  const hasQuakeStatusChannel = sortedChannels.some(
    (channel: Channel): boolean =>
      channel.kind === 'status' && isQuakeChannelKey(normalizeKey(channel.key)),
  )

  for (const channel of sortedChannels) {
    const key = normalizeKey(channel.key)
    const state = stateByChannel.get(channel.channel)

    if (fireAlert === null) {
      const { value, recordedAt } = resolveChannelValue(channel.channel, state, sortedTelemetry)

      if (isFireChannelKey(key) && isFireActive(value)) {
        const label = formatChannelValueLabel(channel.key, normalizeStatus(value), channel.enum_labels)

        fireAlert = {
          key: `${device.device_id}:fire`,
          kind: 'fire',
          title: 'Kebakaran terdeteksi',
          body: `${device.name} melaporkan sensor api aktif pada ${channel.channel} (${formatChannelName(channel.key)}): ${label}. Segera periksa lokasi dan hubungi petugas.`,
          deviceId: device.device_id,
          deviceName: device.name,
          channel: channel.channel,
          channelKey: channel.key,
          value: normalizeStatus(value),
        }
      } else if (
        key.includes('suhu') &&
        typeof value === 'number' &&
        Number.isFinite(value) &&
        value >= TEMP_ALARM_C &&
        isFreshRecord(recordedAt, nowMs, TEMP_ALARM_MAX_AGE_MS)
      ) {
        fireAlert = {
          key: `${device.device_id}:fire`,
          kind: 'fire',
          title: 'Suhu tinggi — potensi kebakaran',
          body: `${device.name} melaporkan suhu ${formatNumber(value, 1)} °C pada ${channel.channel} (${formatChannelName(channel.key)}), melewati ambang alarm ${TEMP_ALARM_C} °C.`,
          deviceId: device.device_id,
          deviceName: device.name,
          channel: channel.channel,
          channelKey: channel.key,
          value: String(value),
        }
      }
    }

    if (quakeAlert === null && isQuakeChannelKey(key)) {
      const isStatusChannel = channel.kind === 'status'

      if (!isStatusChannel && hasQuakeStatusChannel) continue

      const { value, recordedAt } = resolveChannelValue(channel.channel, state, sortedTelemetry)
      const active = isQuakeActive(value)
      const fresh = isFreshRecord(recordedAt, nowMs, QUAKE_MAX_AGE_MS)

      if (active && fresh) {
        const label = formatChannelValueLabel(channel.key, normalizeStatus(value), channel.enum_labels)

        quakeAlert = {
          key: `${device.device_id}:earthquake`,
          kind: 'earthquake',
          title: 'Getaran gempa terdeteksi',
          body: `${device.name} melaporkan getaran gempa pada ${channel.channel} (${formatChannelName(channel.key)}): ${label}. Waspadai potensi gempa dan ikuti arahan keselamatan.`,
          deviceId: device.device_id,
          deviceName: device.name,
          channel: channel.channel,
          channelKey: channel.key,
          value: normalizeStatus(value),
        }
      }
    }

    if (fireAlert !== null && quakeAlert !== null) break
  }

  return [fireAlert, quakeAlert].filter((alert: DetectedAlert | null): alert is DetectedAlert => alert !== null)
}

/** Label singkat jenis peringatan untuk tampilan. */
export const alertKindLabel: Record<AlertKind, string> = {
  fire: 'Kebakaran',
  earthquake: 'Gempa',
}
