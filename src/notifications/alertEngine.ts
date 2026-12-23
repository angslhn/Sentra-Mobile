import * as Notifications from 'expo-notifications'

import { MAX_ALERT_HISTORY, loadAlertSettings, loadStoredAlertState, saveStoredAlertState } from '@/lib/alertStore'
import {
  ALERT_CHANNEL_ID,
  SILENT_CHANNEL_ID,
  ensureAndroidNotificationChannels,
  getNotificationPermissionStatus,
} from '@/notifications/setup'

import type { AlertKind, AlertRecord, DetectedAlert } from '@/helpers/alerts'
import type { AlertSettings } from '@/lib/alertStore'

export type ProcessAlertsResult = {
  active: AlertRecord[]
  history: AlertRecord[]
  newRecords: AlertRecord[]
  settings: AlertSettings
}

const MAX_REASON_LENGTH = 180

/**
 * Mengirim notifikasi lokal Android/iOS untuk satu peringatan. Tidak melempar
 * error bila izin belum diberikan — pemanggil mendapat `false` agar alur scan
 * tetap berjalan.
 *
 * @param record - peringatan yang akan ditampilkan.
 * @param settings - pengaturan suara notifikasi.
 * @returns `true` bila notifikasi berhasil dijadwalkan.
 */
export const sendAlertNotification = async (
  record: AlertRecord,
  settings: AlertSettings,
): Promise<boolean> => {
  try {
    const status = await getNotificationPermissionStatus()

    if (status !== 'granted') return false

    await ensureAndroidNotificationChannels()

    const soundEnabled = settings.soundEnabled

    await Notifications.scheduleNotificationAsync({
      content: {
        title: record.title,
        body: record.body,
        sound: soundEnabled ? 'default' : false,
        priority: Notifications.AndroidNotificationPriority.MAX,
        data: {
          alertId: record.id,
          kind: record.kind,
          deviceId: record.deviceId,
          deviceName: record.deviceName,
          detectedAt: record.detectedAt,
          source: record.source,
        },
      },
      trigger: {
        channelId: soundEnabled ? ALERT_CHANNEL_ID : SILENT_CHANNEL_ID,
      },
    })

    return true
  } catch {
    return false
  }
}

/**
 * Menerapkan hasil deteksi ke state tersimpan, membuat riwayat untuk kejadian
 * baru, dan mengirim notifikasi hanya saat status berubah dari aman ke darurat.
 *
 * @param detected - peringatan aktif hasil pemindaian terbaru.
 * @param options - opsi untuk menonaktifkan notifikasi (mis. pengujian).
 * @returns peringatan aktif, riwayat terbaru, dan record baru.
 */
export const processDetectedAlerts = async (
  detected: DetectedAlert[],
  options: { notify?: boolean } = {},
): Promise<ProcessAlertsResult> => {
  const settings = await loadAlertSettings()
  const stored = await loadStoredAlertState()
  const previousKeys = new Set(stored.activeKeys)
  const latestByKey = new Map<string, AlertRecord>()

  for (const record of stored.history) {
    if (!latestByKey.has(record.key)) latestByKey.set(record.key, record)
  }

  const now = new Date().toISOString()
  const active: AlertRecord[] = []
  const newRecords: AlertRecord[] = []
  const nextKeys = new Set<string>()

  for (const alert of detected) {
    nextKeys.add(alert.key)

    const previousRecord = latestByKey.get(alert.key)

    if (previousKeys.has(alert.key) && previousRecord !== undefined) {
      active.push(previousRecord)
      continue
    }

    const newRecord: AlertRecord = {
      ...alert,
      id: `${alert.key}:${Date.now()}:${newRecords.length}`,
      detectedAt: now,
      source: 'device',
    }

    newRecords.push(newRecord)
    active.push(newRecord)
  }

  const history = [...newRecords, ...stored.history].slice(0, MAX_ALERT_HISTORY)

  await saveStoredAlertState({
    activeKeys: [...nextKeys],
    history,
  })

  if (options.notify !== false) {
    for (const record of newRecords) {
      const enabled =
        record.kind === 'fire' ? settings.fireEnabled : settings.earthquakeEnabled

      if (enabled) await sendAlertNotification(record, settings)
    }
  }

  return { active, history, newRecords, settings }
}

/**
 * Membuat peringatan simulasi untuk demo/UAS, menyimpannya ke riwayat, dan
 * mengirim notifikasi lokal.
 *
 * @param kind - jenis peringatan simulasi.
 * @returns record, riwayat terbaru, dan status pengiriman notifikasi.
 */
export const createTestAlert = async (
  kind: AlertKind,
): Promise<{ record: AlertRecord; history: AlertRecord[]; notified: boolean }> => {
  const now = new Date().toISOString()
  const id = `test:${kind}:${Date.now()}`
  const record: AlertRecord = {
    id,
    key: id,
    kind,
    title:
      kind === 'fire'
        ? 'Uji: Kebakaran terdeteksi'
        : 'Uji: Getaran gempa terdeteksi',
    body:
      kind === 'fire'
        ? 'Simulasi peringatan kebakaran Sentra. Pada perangkat nyata, notifikasi ini muncul saat channel status_api bernilai bahaya atau suhu melewati 50 °C.'
        : 'Simulasi peringatan gempa Sentra. Pada perangkat nyata, notifikasi ini muncul saat channel status_gempa bernilai getar atau event getaran_gempa aktif.',
    deviceId: 'simulasi',
    deviceName: 'Perangkat Simulasi',
    channel: null,
    channelKey: null,
    value: 'simulasi',
    detectedAt: now,
    source: 'test',
  }

  const stored = await loadStoredAlertState()
  const settings = await loadAlertSettings()
  const history = [record, ...stored.history].slice(0, MAX_ALERT_HISTORY)

  await saveStoredAlertState({ activeKeys: stored.activeKeys, history })

  const notified = await sendAlertNotification(record, settings)

  return { record, history, notified }
}

/** Ringkasan alasan kegagalan command yang dipotong agar rapi di kartu riwayat. */
export const truncateAlertText = (text: string): string =>
  text.length > MAX_REASON_LENGTH ? `${text.slice(0, MAX_REASON_LENGTH - 1)}…` : text
