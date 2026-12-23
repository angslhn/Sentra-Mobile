import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AppState } from 'react-native'

import { toErrorMessage } from '@/helpers/apiError'
import {
  DEFAULT_ALERT_SETTINGS,
  loadAlertSettings,
  loadStoredAlertState,
  saveAlertSettings,
  saveStoredAlertState,
} from '@/lib/alertStore'
import { loadAlertSnapshot } from '@/notifications/alertSnapshot'
import { createTestAlert, processDetectedAlerts } from '@/notifications/alertEngine'
import { syncBackgroundAlertTask } from '@/notifications/background'
import { getNotificationPermissionStatus, requestNotificationPermission } from '@/notifications/setup'
import { AlertContext } from '@/providers/alert-context'
import { useAuth } from '@/hooks/useAuth'

import type { ReactElement, ReactNode } from 'react'
import type { AlertKind, AlertRecord } from '@/helpers/alerts'
import type { AlertSettings, StoredAlertState } from '@/lib/alertStore'
import type {
  AlertContextValue,
  AlertScanOptions,
  TestAlertResult,
} from '@/providers/alert-context'

const FOREGROUND_POLL_MS = 15_000

const readPermission = async (): Promise<string> => {
  try {
    return await getNotificationPermissionStatus()
  } catch {
    return 'undetermined'
  }
}

const deriveActive = (stored: StoredAlertState): AlertRecord[] => {
  const activeRecords: AlertRecord[] = []

  for (const key of stored.activeKeys) {
    const record = stored.history.find((item: AlertRecord): boolean => item.key === key)

    if (record !== undefined) activeRecords.push(record)
  }

  return activeRecords
}

/**
 * Menyimpan pengaturan, riwayat peringatan, izin notifikasi, polling
 * foreground, dan registrasi tugas latar belakang Android.
 */
export const AlertProvider = ({ children }: { children: ReactNode }): ReactElement => {
  const { status, user } = useAuth()

  const [ready, setReady] = useState(false)
  const [settings, setSettings] = useState<AlertSettings>(DEFAULT_ALERT_SETTINGS)
  const [active, setActive] = useState<AlertRecord[]>([])
  const [history, setHistory] = useState<AlertRecord[]>([])
  const [permission, setPermission] = useState('undetermined')
  const [backgroundActive, setBackgroundActive] = useState(false)
  const [scanning, setScanning] = useState(false)
  const [lastScanAt, setLastScanAt] = useState<string | null>(null)
  const [scanError, setScanError] = useState<string | null>(null)

  const statusRef = useRef(status)
  const settingsRef = useRef(settings)
  const permissionRef = useRef(permission)
  const scanningRef = useRef(false)

  useEffect((): void => {
    statusRef.current = status
  }, [status])

  useEffect((): void => {
    settingsRef.current = settings
  }, [settings])

  useEffect((): void => {
    permissionRef.current = permission
  }, [permission])

  const refreshLocalState = useCallback(async (): Promise<void> => {
    const [stored, savedSettings, currentPermission] = await Promise.all([
      loadStoredAlertState(),
      loadAlertSettings(),
      readPermission(),
    ])

    settingsRef.current = savedSettings
    permissionRef.current = currentPermission

    setSettings(savedSettings)
    setHistory(stored.history)
    setActive(deriveActive(stored))
    setPermission(currentPermission)
  }, [])

  const syncBackground = useCallback(async (override?: AlertSettings): Promise<boolean> => {
    const current = override ?? settingsRef.current
    const shouldRun =
      statusRef.current === 'authenticated' &&
      current.backgroundEnabled &&
      (current.fireEnabled || current.earthquakeEnabled)

    const activeNow = await syncBackgroundAlertTask(shouldRun)

    setBackgroundActive(activeNow)

    return activeNow
  }, [])

  const scanNow = useCallback(async (options: AlertScanOptions = {}): Promise<void> => {
    if (statusRef.current !== 'authenticated' || scanningRef.current) return

    scanningRef.current = true
    if (options.silent !== true) setScanning(true)

    try {
      const snapshot = await loadAlertSnapshot()

      if (statusRef.current !== 'authenticated') return

      const result = await processDetectedAlerts(snapshot.detected, { notify: true })

      if (statusRef.current !== 'authenticated') return

      settingsRef.current = result.settings
      setSettings(result.settings)
      setActive(result.active)
      setHistory(result.history)
      setLastScanAt(snapshot.scannedAt)
      setScanError(null)
    } catch (err: unknown) {
      setScanError(toErrorMessage(err, 'Gagal memeriksa peringatan perangkat.'))
    } finally {
      scanningRef.current = false
      if (options.silent !== true) setScanning(false)
    }
  }, [])

  const requestPermission = useCallback(async (): Promise<string> => {
    let next = 'undetermined'

    try {
      next = await requestNotificationPermission()
    } catch {
      next = await readPermission()
    }

    permissionRef.current = next
    setPermission(next)

    return next
  }, [])

  const updateSettings = useCallback(
    async (patch: Partial<AlertSettings>): Promise<void> => {
      const next: AlertSettings = { ...settingsRef.current, ...patch }

      settingsRef.current = next
      setSettings(next)

      try {
        await saveAlertSettings(next)
      } catch {
        // Penyimpanan gagal tidak boleh membatalkan perubahan di sesi berjalan.
      }

      await syncBackground(next)
    },
    [syncBackground],
  )

  const sendTest = useCallback(
    async (kind: AlertKind): Promise<TestAlertResult> => {
      let currentPermission = permissionRef.current

      if (currentPermission !== 'granted') {
        currentPermission = await requestPermission()
      }

      const result = await createTestAlert(kind)

      setHistory(result.history)

      return { notified: result.notified, permission: currentPermission }
    },
    [requestPermission],
  )

  const clearHistory = useCallback(async (): Promise<void> => {
    const stored = await loadStoredAlertState()
    const activeSet = new Set(stored.activeKeys)
    const keptKeys = new Set<string>()
    // Peringatan aktif tetap disimpan agar deduplikasi dan tampilan aktif
    // tidak kehilangan catatannya saat riwayat lama dibersihkan.
    const kept = stored.history.filter((record: AlertRecord): boolean => {
      if (!activeSet.has(record.key) || keptKeys.has(record.key)) return false

      keptKeys.add(record.key)

      return true
    })

    await saveStoredAlertState({ activeKeys: stored.activeKeys, history: kept })
    setHistory(kept)
  }, [])

  useEffect((): (() => void) => {
    let cancelled = false

    const initialize = async (): Promise<void> => {
      await refreshLocalState()

      if (!cancelled) setReady(true)
    }

    void initialize()

    return (): void => {
      cancelled = true
    }
  }, [refreshLocalState])

  useEffect((): (() => void) | undefined => {
    if (!ready || status === 'loading') return undefined

    let cancelled = false

    const applySession = async (): Promise<void> => {
      if (status === 'authenticated') {
        await refreshLocalState()

        if (cancelled) return

        await syncBackground()

        if (cancelled) return

        await scanNow()
        return
      }

      const activeNow = await syncBackgroundAlertTask(false)

      if (cancelled) return

      scanningRef.current = false
      setBackgroundActive(activeNow)
      setActive([])
      setScanError(null)
      setScanning(false)
    }

    void applySession()

    return (): void => {
      cancelled = true
    }
  }, [ready, status, user?.id, refreshLocalState, syncBackground, scanNow])

  useEffect((): (() => void) | undefined => {
    if (status !== 'authenticated' || !ready) return undefined
    if (!settings.fireEnabled && !settings.earthquakeEnabled) return undefined

    const timer = setInterval((): void => {
      void scanNow({ silent: true })
    }, FOREGROUND_POLL_MS)

    return (): void => clearInterval(timer)
  }, [status, ready, settings.fireEnabled, settings.earthquakeEnabled, scanNow])

  useEffect((): (() => void) => {
    const subscription = AppState.addEventListener('change', (nextState: string): void => {
      if (nextState === 'active' && statusRef.current === 'authenticated') {
        void scanNow({ silent: true })
      }
    })

    return (): void => {
      subscription.remove()
    }
  }, [scanNow])

  const value = useMemo<AlertContextValue>(
    () => ({
      ready,
      settings,
      active,
      history,
      permission,
      backgroundActive,
      scanning,
      lastScanAt,
      scanError,
      updateSettings,
      requestPermission,
      scanNow,
      sendTest,
      clearHistory,
    }),
    [
      ready,
      settings,
      active,
      history,
      permission,
      backgroundActive,
      scanning,
      lastScanAt,
      scanError,
      updateSettings,
      requestPermission,
      scanNow,
      sendTest,
      clearHistory,
    ],
  )

  return <AlertContext.Provider value={value}>{children}</AlertContext.Provider>
}

export default AlertProvider
