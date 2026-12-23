import { env } from '@/config/env'
import { normalizeApiBaseUrl } from '@/helpers/apiUrl'

/** Error response API yang membawa status HTTP dan judul dari server. */
export class ApiError extends Error {
  readonly status: number
  readonly title: string

  constructor(status: number, title: string, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.title = title
  }
}

type RequestMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE'

type RequestOptions = {
  method?: RequestMethod
  body?: unknown
  signal?: AbortSignal
}

type UnauthorizedHandler = () => void

const REQUEST_TIMEOUT_MS = 20_000

let accessToken: string | null = null
let apiBaseUrl = env.apiBaseUrl
let unauthorizedHandler: UnauthorizedHandler | null = null

/**
 * Menyimpan token akses di memori untuk dipakai seluruh pemanggilan API.
 * Persistensi ke penyimpanan aman diurus `lib/authToken`.
 *
 * @param token - token Bearer aktif, atau `null` saat keluar.
 */
export const setAccessToken = (token: string | null): void => {
  accessToken = token
}

/** Mengembalikan token akses yang sedang aktif di memori. */
export const getAccessToken = (): string | null => accessToken

/**
 * Mengatur base URL API yang dipakai seluruh request berikutnya.
 *
 * @param raw - URL server API, sudah atau belum memuat akhiran `/api`.
 */
export const setApiBaseUrl = (raw: string): void => {
  apiBaseUrl = normalizeApiBaseUrl(raw)
}

/** Mengembalikan base URL API yang sedang aktif. */
export const getApiBaseUrl = (): string => apiBaseUrl

/**
 * Mendaftarkan callback yang dipanggil saat request terautentikasi mendapat 401.
 *
 * @param handler - callback pembersih sesi, atau `null` untuk melepasnya.
 */
export const setUnauthorizedHandler = (handler: UnauthorizedHandler | null): void => {
  unauthorizedHandler = handler
}

/**
 * Memanggil API dan mengembalikan isi `data` dari amplop response. Semua
 * kegagalan HTTP diubah menjadi `ApiError` supaya pemanggil cukup menangkap
 * satu tipe error.
 *
 * @param path - path relatif terhadap base URL, mis. `/auth/sign-in`.
 * @param options - metode, body JSON, dan sinyal pembatalan opsional.
 * @returns isi `data` dari response API.
 * @throws {ApiError} Bila jaringan gagal, timeout, atau server mengembalikan status non-2xx.
 */
export const request = async <TData>(
  path: string,
  options: RequestOptions = {},
): Promise<TData> => {
  if (apiBaseUrl.length === 0) {
    throw new ApiError(
      0,
      'Server belum diatur',
      'Alamat server API belum diisi. Buka bagian Server API lalu masukkan URL backend Sentra.',
    )
  }

  const headers: Record<string, string> = { Accept: 'application/json' }

  if (options.body !== undefined) headers['Content-Type'] = 'application/json'

  if (accessToken !== null) headers['Authorization'] = `Bearer ${accessToken}`

  const controller = new AbortController()
  const timeout = setTimeout((): void => controller.abort(), REQUEST_TIMEOUT_MS)
  const forwardAbort = (): void => controller.abort()

  options.signal?.addEventListener('abort', forwardAbort)

  let response: Response

  try {
    response = await fetch(`${apiBaseUrl}${path}`, {
      method: options.method ?? 'GET',
      headers,
      ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) }),
      signal: controller.signal,
    })
  } catch {
    if (options.signal?.aborted === true) {
      throw new ApiError(0, 'Dibatalkan', 'Permintaan dibatalkan.')
    }

    if (controller.signal.aborted) {
      throw new ApiError(
        0,
        'Waktu habis',
        'Server tidak merespons dalam batas waktu. Periksa koneksi lalu coba lagi.',
      )
    }

    throw new ApiError(
      0,
      'Tidak terhubung',
      'Tidak dapat terhubung ke server. Periksa koneksi dan alamat server API.',
    )
  } finally {
    clearTimeout(timeout)
    options.signal?.removeEventListener('abort', forwardAbort)
  }

  const text = await response.text()
  let payload: unknown

  if (text.length > 0) {
    try {
      payload = JSON.parse(text) as unknown
    } catch {
      payload = undefined
    }
  }

  if (!response.ok) {
    const record =
      typeof payload === 'object' && payload !== null
        ? (payload as Record<string, unknown>)
        : {}

    const title = typeof record['title'] === 'string' ? record['title'] : 'Permintaan Gagal'
    const message =
      typeof record['message'] === 'string'
        ? record['message']
        : `Permintaan gagal (${response.status}).`

    if (
      response.status === 401 &&
      accessToken !== null &&
      !path.startsWith('/auth/sign-in') &&
      !path.startsWith('/auth/sign-up')
    ) {
      unauthorizedHandler?.()
    }

    throw new ApiError(response.status, title, message)
  }

  if (typeof payload !== 'object' || payload === null || !('data' in payload)) {
    return undefined as TData
  }

  return (payload as { data: TData }).data
}
