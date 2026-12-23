import { createContext } from 'react'

import type { AlertKind, AlertRecord } from '@/helpers/alerts'
import type { AlertSettings } from '@/lib/alertStore'

export type AlertScanOptions = {
  /** `true` saat polling agar indikator memuat tidak berkedip tiap interval. */
  silent?: boolean
}

export type TestAlertResult = {
  notified: boolean
  permission: string
}

export type AlertContextValue = {
  ready: boolean
  settings: AlertSettings
  active: AlertRecord[]
  history: AlertRecord[]
  permission: string
  backgroundActive: boolean
  scanning: boolean
  lastScanAt: string | null
  scanError: string | null
  updateSettings: (patch: Partial<AlertSettings>) => Promise<void>
  requestPermission: () => Promise<string>
  scanNow: (options?: AlertScanOptions) => Promise<void>
  sendTest: (kind: AlertKind) => Promise<TestAlertResult>
  clearHistory: () => Promise<void>
}

/** Konteks peringatan kebakaran/gempa; `undefined` berarti di luar provider. */
export const AlertContext = createContext<AlertContextValue | undefined>(undefined)
