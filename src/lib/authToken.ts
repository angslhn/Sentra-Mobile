import * as SecureStore from 'expo-secure-store'
import { Platform } from 'react-native'

import { setAccessToken } from '@/lib/http'

const TOKEN_KEY = 'sentra.accessToken'

let webMemoryToken: string | null = null

/**
 * Membaca token akses tersimpan dari penyimpanan aman perangkat.
 *
 * @returns token tersimpan, atau `null` bila belum pernah masuk.
 */
export const getStoredToken = async (): Promise<string | null> => {
  if (Platform.OS === 'web') return webMemoryToken

  return SecureStore.getItemAsync(TOKEN_KEY)
}

/**
 * Menyimpan token akses ke penyimpanan aman dan memperbarui memori HTTP.
 *
 * @param token - access token dari respons login.
 */
export const saveStoredToken = async (token: string): Promise<void> => {
  setAccessToken(token)

  if (Platform.OS === 'web') {
    webMemoryToken = token
    return
  }

  await SecureStore.setItemAsync(TOKEN_KEY, token)
}

/**
 * Menghapus token akses dari penyimpanan aman dan memori HTTP.
 */
export const clearStoredToken = async (): Promise<void> => {
  setAccessToken(null)

  if (Platform.OS === 'web') {
    webMemoryToken = null
    return
  }

  await SecureStore.deleteItemAsync(TOKEN_KEY)
}

/**
 * Memuat token tersimpan ke memori HTTP untuk sesi baru atau background task.
 *
 * @returns token yang berhasil dimuat, atau `null`.
 */
export const loadTokenIntoMemory = async (): Promise<string | null> => {
  const token = await getStoredToken()

  setAccessToken(token)

  return token
}
