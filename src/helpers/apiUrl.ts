/**
 * Menormalkan base URL API. Origin tanpa path diberi akhiran `/api` agar
 * seluruh service yang memanggil `/auth/...` dan `/devices/...` tetap
 * mengarah ke router API.
 *
 * @param raw - nilai URL mentah.
 * @returns base URL tanpa garis miring di ujung, atau string kosong bila tidak diisi.
 */
export const normalizeApiBaseUrl = (raw: string | null | undefined): string => {
  if (typeof raw !== 'string') return ''

  const trimmed = raw.trim().replace(/\/+$/, '')

  if (trimmed.length === 0) return ''

  try {
    const parsed = new URL(trimmed)
    const path = parsed.pathname.replace(/\/+$/, '')

    if (path.length === 0) {
      parsed.pathname = '/api'

      return parsed.toString().replace(/\/+$/, '')
    }

    return trimmed
  } catch {
    return trimmed
  }
}

/**
 * Memeriksa apakah URL server API valid dan memakai protokol HTTP(S).
 *
 * @param raw - URL yang akan diperiksa.
 * @returns `true` bila URL dapat dipakai sebagai alamat server.
 */
export const isValidApiUrl = (raw: string): boolean => {
  const normalized = normalizeApiBaseUrl(raw)

  if (normalized.length === 0) return false

  try {
    const parsed = new URL(normalized)

    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}
