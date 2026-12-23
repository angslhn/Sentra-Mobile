import { normalizeApiBaseUrl } from '@/helpers/apiUrl'

/**
 * Konfigurasi publik Expo yang dibaca saat bundling. `EXPO_PUBLIC_API_URL`
 * boleh berisi origin saja (`https://api.contoh.id`) atau lengkap dengan `/api`.
 * Nilai kosong dapat diisi pengguna lewat layar masuk (disimpan di perangkat).
 */
const rawApiUrl = process.env.EXPO_PUBLIC_API_URL ?? ''

export const env = {
  apiBaseUrl: normalizeApiBaseUrl(rawApiUrl),
} as const
