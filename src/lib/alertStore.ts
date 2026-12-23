import AsyncStorage from '@react-native-async-storage/async-storage'

import type { AlertRecord } from '@/helpers/alerts'

export type AlertSettings = {
  fireEnabled: boolean
  earthquakeEnabled: boolean
  backgroundEnabled: boolean
  soundEnabled: boolean
}

export type StoredAlertState = {
  activeKeys: string[]
  history: AlertRecord[]
}

export const DEFAULT_ALERT_SETTINGS: AlertSettings = {
  fireEnabled: true,
  earthquakeEnabled: true,
  backgroundEnabled: true,
  soundEnabled: true,
}

export const MAX_ALERT_HISTORY = 60

const SETTINGS_KEY = 'sentra.alertSettings.v1'
const STATE_KEY = 'sentra.alertState.v1'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

/**
 * Memuat pengaturan peringatan dari penyimpanan perangkat.
 *
 * @returns pengaturan tersimpan, atau default bila belum ada/rusak.
 */
export const loadAlertSettings = async (): Promise<AlertSettings> => {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY)

    if (raw === null) return DEFAULT_ALERT_SETTINGS

    const parsed: unknown = JSON.parse(raw)

    if (!isRecord(parsed)) return DEFAULT_ALERT_SETTINGS

    return {
      fireEnabled:
        typeof parsed['fireEnabled'] === 'boolean'
          ? parsed['fireEnabled']
          : DEFAULT_ALERT_SETTINGS.fireEnabled,
      earthquakeEnabled:
        typeof parsed['earthquakeEnabled'] === 'boolean'
          ? parsed['earthquakeEnabled']
          : DEFAULT_ALERT_SETTINGS.earthquakeEnabled,
      backgroundEnabled:
        typeof parsed['backgroundEnabled'] === 'boolean'
          ? parsed['backgroundEnabled']
          : DEFAULT_ALERT_SETTINGS.backgroundEnabled,
      soundEnabled:
        typeof parsed['soundEnabled'] === 'boolean'
          ? parsed['soundEnabled']
          : DEFAULT_ALERT_SETTINGS.soundEnabled,
    }
  } catch {
    return DEFAULT_ALERT_SETTINGS
  }
}

/**
 * Menyimpan pengaturan peringatan ke penyimpanan perangkat.
 *
 * @param settings - pengaturan lengkap yang akan disimpan.
 */
export const saveAlertSettings = async (settings: AlertSettings): Promise<void> => {
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
}

const isAlertRecord = (value: unknown): value is AlertRecord => {
  if (!isRecord(value)) return false

  return (
    typeof value['id'] === 'string' &&
    typeof value['key'] === 'string' &&
    (value['kind'] === 'fire' || value['kind'] === 'earthquake') &&
    typeof value['title'] === 'string' &&
    typeof value['body'] === 'string' &&
    typeof value['deviceId'] === 'string' &&
    typeof value['deviceName'] === 'string' &&
    typeof value['detectedAt'] === 'string'
  )
}

/**
 * Memuat state peringatan (kunci aktif + riwayat) dari penyimpanan perangkat.
 *
 * @returns state tersimpan, atau state kosong bila belum ada/rusak.
 */
export const loadStoredAlertState = async (): Promise<StoredAlertState> => {
  try {
    const raw = await AsyncStorage.getItem(STATE_KEY)

    if (raw === null) return { activeKeys: [], history: [] }

    const parsed: unknown = JSON.parse(raw)

    if (!isRecord(parsed)) return { activeKeys: [], history: [] }

    const activeKeys = Array.isArray(parsed['activeKeys'])
      ? parsed['activeKeys'].filter((item: unknown): item is string => typeof item === 'string')
      : []
    const history = Array.isArray(parsed['history'])
      ? parsed['history'].filter(isAlertRecord).slice(0, MAX_ALERT_HISTORY)
      : []

    return { activeKeys, history }
  } catch {
    return { activeKeys: [], history: [] }
  }
}

/**
 * Menyimpan state peringatan agar deduplikasi tetap konsisten antara scan
 * foreground dan background task.
 *
 * @param state - kunci aktif dan riwayat peringatan.
 */
export const saveStoredAlertState = async (state: StoredAlertState): Promise<void> => {
  await AsyncStorage.setItem(STATE_KEY, JSON.stringify(state))
}
