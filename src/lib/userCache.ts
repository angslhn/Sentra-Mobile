import AsyncStorage from '@react-native-async-storage/async-storage'

import type { User } from '@/@types/api'

const USER_KEY = 'sentra.auth.user.v1'

const isUser = (value: unknown): value is User => {
  if (typeof value !== 'object' || value === null) return false

  const record = value as Record<string, unknown>

  return (
    typeof record['id'] === 'string' &&
    typeof record['id_dashboard'] === 'string' &&
    typeof record['username'] === 'string' &&
    typeof record['created_at'] === 'string' &&
    typeof record['updated_at'] === 'string'
  )
}

/**
 * Memuat profil pengguna terakhir dari penyimpanan perangkat agar aplikasi
 * tetap dapat dibuka saat server sementara tidak terjangkau.
 *
 * @returns profil tersimpan, atau `null` bila belum ada/rusak.
 */
export const loadCachedUser = async (): Promise<User | null> => {
  try {
    const raw = await AsyncStorage.getItem(USER_KEY)

    if (raw === null) return null

    const parsed: unknown = JSON.parse(raw)

    return isUser(parsed) ? parsed : null
  } catch {
    return null
  }
}

/**
 * Menyimpan profil pengguna terakhir ke penyimpanan perangkat.
 *
 * @param user - profil dari respons API.
 */
export const saveCachedUser = async (user: User): Promise<void> => {
  await AsyncStorage.setItem(USER_KEY, JSON.stringify(user))
}

/** Menghapus profil pengguna tersimpan saat keluar atau sesi berakhir. */
export const clearCachedUser = async (): Promise<void> => {
  await AsyncStorage.removeItem(USER_KEY)
}
