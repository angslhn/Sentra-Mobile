import { useContext } from 'react'

import { AuthContext } from '@/providers/auth-context'

import type { AuthContextValue } from '@/providers/auth-context'

/**
 * Mengakses konteks sesi aplikasi.
 *
 * @returns nilai konteks sesi yang aktif.
 * @throws {Error} Bila dipanggil di luar `AuthProvider`.
 */
export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext)

  if (context === undefined) {
    throw new Error('useAuth harus dipakai di dalam AuthProvider.')
  }

  return context
}

export default useAuth
