import { createContext } from 'react'

import type { SignInInput, SignUpResult, User } from '@/@types/api'

export type AuthStatus = 'loading' | 'authenticated' | 'anonymous'

export type AuthContextValue = {
  user: User | null
  status: AuthStatus
  signIn: (input: SignInInput) => Promise<void>
  signUp: (input: SignInInput) => Promise<SignUpResult>
  signOut: () => Promise<void>
  refreshUser: () => Promise<void>
}

/** Konteks sesi aplikasi; `undefined` berarti dipakai di luar provider. */
export const AuthContext = createContext<AuthContextValue | undefined>(undefined)
