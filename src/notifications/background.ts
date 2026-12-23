import * as BackgroundTask from 'expo-background-task'
import * as TaskManager from 'expo-task-manager'

import { restoreApiUrlMemory } from '@/lib/apiUrl'
import { loadTokenIntoMemory } from '@/lib/authToken'
import { loadAlertSnapshot } from '@/notifications/alertSnapshot'
import { processDetectedAlerts } from '@/notifications/alertEngine'

export const BACKGROUND_ALERT_TASK = 'sentra-background-alert-scan'
export const BACKGROUND_ALERT_MIN_INTERVAL_MINUTES = 15

// Task harus didefinisikan di module scope agar ditemukan runtime background.
if (!TaskManager.isTaskDefined(BACKGROUND_ALERT_TASK)) {
  TaskManager.defineTask(BACKGROUND_ALERT_TASK, async () => {
    try {
      const token = await loadTokenIntoMemory()

      if (token === null) return BackgroundTask.BackgroundTaskResult.Success

      await restoreApiUrlMemory()

      const snapshot = await loadAlertSnapshot()
      await processDetectedAlerts(snapshot.detected, { notify: true })

      return BackgroundTask.BackgroundTaskResult.Success
    } catch {
      return BackgroundTask.BackgroundTaskResult.Failed
    }
  })
}

/**
 * Mendaftarkan atau melepas tugas latar belakang pemindaian peringatan.
 * Android memakai WorkManager dengan interval minimum 15 menit; eksekusi bisa
 * lebih lambat tergantung kebijakan baterai perangkat.
 *
 * @param enabled - `true` untuk mendaftarkan, `false` untuk melepas.
 * @returns `true` bila tugas aktif setelah operasi selesai.
 */
export const syncBackgroundAlertTask = async (enabled: boolean): Promise<boolean> => {
  try {
    const registered = await TaskManager.isTaskRegisteredAsync(BACKGROUND_ALERT_TASK)

    if (!enabled) {
      if (registered) await BackgroundTask.unregisterTaskAsync(BACKGROUND_ALERT_TASK)

      return false
    }

    const status = await BackgroundTask.getStatusAsync()

    if (status !== BackgroundTask.BackgroundTaskStatus.Available) return false

    if (!registered) {
      await BackgroundTask.registerTaskAsync(BACKGROUND_ALERT_TASK, {
        minimumInterval: BACKGROUND_ALERT_MIN_INTERVAL_MINUTES,
      })
    }

    return true
  } catch {
    return false
  }
}

/**
 * Memicu worker background secara manual (hanya bekerja pada build debug).
 *
 * @returns `true` bila worker berhasil dipicu.
 */
export const triggerBackgroundTaskForTesting = async (): Promise<boolean> => {
  try {
    return await BackgroundTask.triggerTaskWorkerForTestingAsync()
  } catch {
    return false
  }
}
