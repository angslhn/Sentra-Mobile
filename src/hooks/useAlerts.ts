import { useContext } from 'react'

import { AlertContext } from '@/providers/alert-context'

import type { AlertContextValue } from '@/providers/alert-context'

/**
 * Mengakses konteks peringatan kebakaran/gempa.
 *
 * @returns nilai konteks peringatan yang aktif.
 * @throws {Error} Bila dipanggil di luar `AlertProvider`.
 */
export const useAlerts = (): AlertContextValue => {
  const context = useContext(AlertContext)

  if (context === undefined) {
    throw new Error('useAlerts harus dipakai di dalam AlertProvider.')
  }

  return context
}

export default useAlerts
