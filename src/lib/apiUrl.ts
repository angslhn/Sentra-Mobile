import AsyncStorage from '@react-native-async-storage/async-storage'

import { env } from '@/config/env'
import { isValidApiUrl, normalizeApiBaseUrl } from '@/helpers/apiUrl'
import { setApiBaseUrl } from '@/lib/http'

const API_URL_KEY = 'sentra.apiUrl.v1'

/**
 * Memuat base URL API dari penyimpanan perangkat, lalu jatuh ke nilai
 * `EXPO_PUBLIC_API_URL` bila belum pernah diisi pengguna.
 *
 * @returns base URL yang kini aktif di memori HTTP.
 */
export const initializeApiUrl = async (): Promise<string> => {
  let stored: string | null = null

  try {
    stored = await AsyncStorage.getItem(API_URL_KEY)
  } catch {
    stored = null
  }

  const normalized = normalizeApiBaseUrl(
    stored !== null && stored.trim().length > 0 ? stored : env.apiBaseUrl,
  )

  setApiBaseUrl(normalized)

  return normalized
}

/**
 * Menyimpan base URL API baru setelah memastikan formatnya valid.
 *
 * @param raw - URL server API yang dimasukkan pengguna.
 * @returns base URL ternormalisasi yang tersimpan.
 * @throws {Error} Bila URL kosong atau bukan HTTP(S) yang valid.
 */
export const persistApiUrl = async (raw: string): Promise<string> => {
  if (!isValidApiUrl(raw)) {
    throw new Error(
      'Alamat server tidak valid. Contoh yang benar: http://192.168.1.10:3000/api atau https://api.contoh.id/api.',
    )
  }

  const normalized = normalizeApiBaseUrl(raw)

  await AsyncStorage.setItem(API_URL_KEY, normalized)
  setApiBaseUrl(normalized)

  return normalized
}

/** Membaca ulang base URL tersimpan ke memori HTTP (dipakai background task). */
export const restoreApiUrlMemory = async (): Promise<string> => initializeApiUrl()
