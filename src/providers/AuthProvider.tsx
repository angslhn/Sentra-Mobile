import { useCallback, useEffect, useMemo, useState } from 'react'

import { env } from '@/config/env'
import { initializeApiUrl } from '@/lib/apiUrl'
import { clearStoredToken, loadTokenIntoMemory, saveStoredToken } from '@/lib/authToken'
import { setApiBaseUrl, setUnauthorizedHandler } from '@/lib/http'
import { clearCachedUser, loadCachedUser, saveCachedUser } from '@/lib/userCache'
import { AuthContext } from '@/providers/auth-context'
import * as AuthService from '@/services/auth'

import { ApiError } from '@/lib/http'

import type { ReactElement, ReactNode } from 'react'
import type { AuthContextValue, AuthStatus } from '@/providers/auth-context'
import type { SignInInput, SignUpResult, User } from '@/@types/api'

/**
 * Menyediakan sesi aplikasi. Token disimpan di SecureStore, profil terakhir
 * di-cache agar aplikasi tetap terbuka saat jaringan putus, lalu diverifikasi
 * ulang ke `/auth/me` ketika server terjangkau.
 */
export const AuthProvider = ({ children }: { children: ReactNode }): ReactElement => {
  const [user, setUser] = useState<User | null>(null)
  const [status, setStatus] = useState<AuthStatus>('loading')

  const clearSession = useCallback(async (): Promise<void> => {
    try {
      await clearStoredToken()
    } catch {
      // Token di memori sudah dibersihkan oleh clearStoredToken.
    }

    try {
      await clearCachedUser()
    } catch {
      // Cache profil boleh gagal dihapus; status sesi tetap direset.
    }

    setUser(null)
    setStatus('anonymous')
  }, [])

  useEffect((): (() => void) => {
    setUnauthorizedHandler((): void => {
      void clearSession()
    })

    return (): void => setUnauthorizedHandler(null)
  }, [clearSession])

  useEffect((): (() => void) => {
    let cancelled = false

    const bootstrap = async (): Promise<void> => {
      try {
        await initializeApiUrl()
      } catch {
        setApiBaseUrl(env.apiBaseUrl)
      }

      let token: string | null = null

      try {
        token = await loadTokenIntoMemory()
      } catch {
        token = null
      }

      if (cancelled) return

      if (token === null) {
        setUser(null)
        setStatus('anonymous')
        return
      }

      const cached = await loadCachedUser()

      if (cancelled) return

      if (cached !== null) {
        setUser(cached)
        setStatus('authenticated')
      }

      try {
        const current = await AuthService.me()

        if (cancelled) return

        setUser(current)
        setStatus('authenticated')
        await saveCachedUser(current)
      } catch (err: unknown) {
        if (cancelled) return

        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          await clearSession()
          return
        }

        // Gangguan jaringan/server: pertahankan sesi cache bila ada.
        if (cached === null) await clearSession()
      }
    }

    void bootstrap()

    return (): void => {
      cancelled = true
    }
  }, [clearSession])

  const signIn = useCallback(async (input: SignInInput): Promise<void> => {
    const result = await AuthService.signIn(input)

    await saveStoredToken(result.accessToken)

    try {
      await saveCachedUser(result.user)
    } catch {
      // Cache profil opsional; sesi tetap aktif dengan data dari respons login.
    }

    setUser(result.user)
    setStatus('authenticated')
  }, [])

  const signUp = useCallback(
    async (input: SignInInput): Promise<SignUpResult> => AuthService.signUp(input),
    [],
  )

  const refreshUser = useCallback(async (): Promise<void> => {
    try {
      const current = await AuthService.me()

      setUser(current)
      setStatus('authenticated')

      try {
        await saveCachedUser(current)
      } catch {
        // Cache profil opsional.
      }
    } catch (err: unknown) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        await clearSession()
        return
      }

      throw err
    }
  }, [clearSession])

  const signOut = useCallback(async (): Promise<void> => {
    await clearSession()
  }, [clearSession])

  const value = useMemo<AuthContextValue>(
    () => ({ user, status, signIn, signUp, signOut, refreshUser }),
    [user, status, signIn, signUp, signOut, refreshUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider
